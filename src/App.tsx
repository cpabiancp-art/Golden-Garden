import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BOARD_SIZE,
  BoardGrid,
  CellCoord,
  FloatingMessage,
  FRUIT_STYLES,
  GameMode,
  GameScreen,
  HintMove,
  LevelConfig,
  Piece,
  SavedProgress,
  UndoSnapshot,
} from './game/types';
import {
  canPieceFitAnywhere,
  canPlacePiece,
  cloneBoard,
  createEmptyBoard,
  createSeededBoard,
  findBestHint,
  generateSmartTray,
  getLevelConfig,
  getLinesCompletedIfPlaced,
  hasAnyValidMove,
} from './game/pieces';
import {
  playHintSound,
  playLevelUpSound,
  playLineClearSound,
  playPickupSound,
  playPlaceSound,
  playSoftErrorSound,
  playUndoSound,
  setSoundEnabled,
} from './game/audio';
import { loadProgress, saveProgress } from './game/storage';
import {
  hideBottomBanner,
  initializeAds,
  maybeShowInterstitial,
  showBottomBanner,
  showNativeRewardedAd,
} from './game/ads';
import { TitleScreen } from './components/TitleScreen';
import { GameBoard, ParticleBurst } from './components/GameBoard';
import { PiecePreview } from './components/PiecePreview';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { AdPreviewModal } from './components/AdPreviewModal';
import {
  ArrowRight,
  Home,
  Lightbulb,
  PlayCircle,
  RotateCcw,
  Star,
  Trophy,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface DragState {
  pieceIndex: number;
  piece: Piece;
  pointerId: number;
  pointerType: string;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  moved: boolean;
}

const COMBO_PRAISES = [
  'Nice!',
  'Great!',
  'Wonderful!',
  'Amazing!',
  'Masterful!',
];

const MULTI_LINE_PRAISES: Record<number, string> = {
  2: 'Double Harvest!',
  3: 'Triple Clear!',
  4: 'Incredible Clear!',
};

function getAnchorForCenter(
  piece: Piece,
  centerR: number,
  centerC: number,
): CellCoord {
  const r = Math.max(
    0,
    Math.min(BOARD_SIZE - piece.rows, Math.round(centerR - (piece.rows - 1) / 2)),
  );
  const c = Math.max(
    0,
    Math.min(BOARD_SIZE - piece.cols, Math.round(centerC - (piece.cols - 1) / 2)),
  );
  return { r, c };
}

function getGoalProgressText(
  config: LevelConfig,
  score: number,
  linesCleared: number,
  goldCollected: number,
): { current: number; target: number; label: string; pct: number } {
  if (config.goalType === 'lines') {
    const current = Math.min(config.target, linesCleared);
    return {
      current,
      target: config.target,
      label: `${current} / ${config.target} lines`,
      pct: Math.min(100, Math.round((current / config.target) * 100)),
    };
  }
  if (config.goalType === 'gold') {
    const current = Math.min(config.target, goldCollected);
    return {
      current,
      target: config.target,
      label: `${current} / ${config.target} golden apples`,
      pct: Math.min(100, Math.round((current / config.target) * 100)),
    };
  }
  const current = Math.min(config.target, score);
  return {
    current,
    target: config.target,
    label: `${current} / ${config.target} pts`,
    pct: Math.min(100, Math.round((current / config.target) * 100)),
  };
}

export default function App() {
  const [progress, setProgress] = useState<SavedProgress>(() => {
    const loaded = loadProgress();
    setSoundEnabled(loaded.soundEnabled);
    return loaded;
  });

  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [mode, setMode] = useState<GameMode>('classic');
  const [currentLevel, setCurrentLevel] = useState<number>(progress.highestLevel);

  const [board, setBoard] = useState<BoardGrid>(() => createEmptyBoard());
  const [tray, setTray] = useState<(Piece | null)[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [linesCleared, setLinesCleared] = useState(0);
  const [goldCollected, setGoldCollected] = useState(0);
  const [placementsCount, setPlacementsCount] = useState(0);
  const [hintsLeft, setHintsLeft] = useState(3);
  const [undoSnapshot, setUndoSnapshot] = useState<UndoSnapshot | null>(null);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const [selectedPieceIndex, setSelectedPieceIndex] = useState<number | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [previewPos, setPreviewPos] = useState<CellCoord | null>(null);
  const [clearingKeys, setClearingKeys] = useState<Set<string>>(new Set());
  const [hint, setHint] = useState<HintMove | null>(null);
  const [floatingMessages, setFloatingMessages] = useState<FloatingMessage[]>([]);
  const [particleBurst, setParticleBurst] = useState<ParticleBurst | null>(null);
  const [nudging, setNudging] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [isBusyClearing, setIsBusyClearing] = useState(false);
  const [boardPixelSize, setBoardPixelSize] = useState(380);
  const [reviveUsed, setReviveUsed] = useState(false);
  const [bannerActive, setBannerActive] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [pendingAdReward, setPendingAdReward] = useState<'hints' | 'revive' | null>(null);
  const [isLoadingAd, setIsLoadingAd] = useState(false);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const msgCounterRef = useRef(1);
  const burstCounterRef = useRef(1);
  const dragStateRef = useRef<DragState | null>(null);

  dragStateRef.current = dragState;

  const levelConfig = useMemo(
    () => (mode === 'levels' ? getLevelConfig(currentLevel) : null),
    [currentLevel, mode],
  );

  // Initialize AdMob SDK once on startup (no-op on web preview)
  useEffect(() => {
    initializeAds().catch(() => {});
  }, []);

  // Show bottom adaptive banner strictly during active gameplay on native Android/iOS
  useEffect(() => {
    let active = true;
    if (screen === 'PLAYING') {
      showBottomBanner()
        .then((shown) => {
          if (active) setBannerActive(shown);
        })
        .catch(() => {});
    } else {
      hideBottomBanner().catch(() => {});
      setBannerActive(false);
    }
    return () => {
      active = false;
    };
  }, [screen]);

  // Clean up any scheduled timers on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  // Measure board size so floating dragged pieces match exact board cell scale!
  useEffect(() => {
    if (screen === 'TITLE_MENU') return;
    const updateSize = () => {
      if (boardRef.current) {
        const rect = boardRef.current.getBoundingClientRect();
        if (rect.width > 0) setBoardPixelSize(rect.width);
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [screen, mode, currentLevel]);

  const updateProgress = useCallback(
    (updater: (prev: SavedProgress) => SavedProgress) => {
      setProgress((prev) => {
        const next = updater(prev);
        saveProgress(next);
        setSoundEnabled(next.soundEnabled);
        return next;
      });
    },
    [],
  );

  const toggleSound = useCallback(() => {
    updateProgress((prev) => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }));
  }, [updateProgress]);

  const pushFloatingMessage = useCallback(
    (
      text: string,
      xPercent: number,
      yPercent: number,
      tone: 'normal' | 'combo' | 'gold' = 'normal',
      subtext?: string,
    ) => {
      const id = `m_${msgCounterRef.current++}`;
      setFloatingMessages((prev) => [
        ...prev.slice(-3),
        { id, text, subtext, xPercent, yPercent, tone },
      ]);
      scheduleTimeout(() => {
        setFloatingMessages((prev) => prev.filter((m) => m.id !== id));
      }, 1180);
    },
    [scheduleTimeout],
  );

  const startGame = useCallback(
    (targetMode: GameMode, levelNumber?: number) => {
      clearScheduledTimers();
      const lvl = levelNumber ?? progress.highestLevel;
      const cfg = targetMode === 'levels' ? getLevelConfig(lvl) : null;

      const freshBoard = cfg
        ? createSeededBoard(cfg.prefillCount, cfg.goldenOnBoard)
        : createSeededBoard(6, 1);
      const freshTray = generateSmartTray(freshBoard, 0, false);

      setMode(targetMode);
      setCurrentLevel(lvl);
      setBoard(freshBoard);
      setTray(freshTray);
      setScore(0);
      setCombo(0);
      setLinesCleared(0);
      setGoldCollected(0);
      setPlacementsCount(0);
      setHintsLeft(3);
      setUndoSnapshot(null);
      setIsNewRecord(false);
      setSelectedPieceIndex(null);
      setDragState(null);
      setPreviewPos(null);
      setClearingKeys(new Set());
      setHint(null);
      setFloatingMessages([]);
      setConfirmRestart(false);
      setIsBusyClearing(false);
      setReviveUsed(false);
      setPendingAdReward(null);
      setScreen('PLAYING');
    },
    [clearScheduledTimers, progress.highestLevel],
  );

  const activePieceIndex = dragState ? dragState.pieceIndex : selectedPieceIndex;
  const activePiece =
    activePieceIndex !== null ? (tray[activePieceIndex] ?? null) : null;

  const boardCellSize = useMemo(() => {
    const gap = 6;
    const innerPad = 14;
    return Math.max(24, (boardPixelSize - innerPad - gap * (BOARD_SIZE - 1)) / BOARD_SIZE);
  }, [boardPixelSize]);

  // Compute which tray pieces can fit right now for gentle visual dimming
  const pieceCanFit = useMemo(
    () => tray.map((p) => (p ? canPieceFitAnywhere(board, p) : false)),
    [board, tray],
  );

  // Convert pointer screen coords to board anchor position
  const getPreviewFromPointer = useCallback(
    (piece: Piece, clientX: number, clientY: number, pointerType: string): CellCoord | null => {
      if (!boardRef.current) return null;
      const rect = boardRef.current.getBoundingClientRect();
      // Lift dragged piece slightly above finger on touchscreens for full visibility
      const liftY = pointerType === 'touch' ? 70 : 12;
      const adjustedY = clientY - liftY;

      const margin = rect.width * 0.14;
      if (
        clientX < rect.left - margin ||
        clientX > rect.right + margin ||
        adjustedY < rect.top - margin ||
        adjustedY > rect.bottom + margin
      ) {
        return null;
      }

      const relX = (clientX - rect.left) / rect.width;
      const relY = (adjustedY - rect.top) / rect.height;
      const centerC = relX * BOARD_SIZE - 0.5;
      const centerR = relY * BOARD_SIZE - 0.5;
      return getAnchorForCenter(piece, centerR, centerC);
    },
    [],
  );

  const placePieceAt = useCallback(
    (pieceIndex: number, startR: number, startC: number) => {
      if (isBusyClearing || screen !== 'PLAYING') return false;
      const piece = tray[pieceIndex];
      if (!piece) return false;
      if (!canPlacePiece(board, piece, startR, startC)) {
        playSoftErrorSound();
        return false;
      }

      // Save undo snapshot before mutating anything
      const snapshot: UndoSnapshot = {
        board: cloneBoard(board),
        tray: tray.map((p) => (p ? { ...p } : null)),
        score,
        combo,
        linesCleared,
        goldCollected,
        placementsCount,
        hintsLeft,
      };
      setUndoSnapshot(snapshot);
      setConfirmRestart(false);
      setHint(null);
      setSelectedPieceIndex(null);
      setDragState(null);
      setPreviewPos(null);

      // Build board with the placed piece
      const nextBoard = cloneBoard(board);
      const now = Date.now();
      piece.cells.forEach((cell, idx) => {
        const isGolden = Boolean(piece.hasGolden && idx === 0);
        nextBoard[startR + cell.r][startC + cell.c] = {
          kind: isGolden ? 'gold' : piece.kind,
          isGolden,
          placedAt: now,
        };
      });

      const { rows, cols } = getLinesCompletedIfPlaced(board, piece, startR, startC);
      const totalNewLines = rows.length + cols.length;
      const nextTray = tray.map((p, idx) => (idx === pieceIndex ? null : p));
      const nextPlacements = placementsCount + 1;
      const placedCenterX = ((startC + piece.cols / 2) / BOARD_SIZE) * 100;
      const placedCenterY = ((startR + piece.rows / 2) / BOARD_SIZE) * 100;

      // Placement base points
      const basePoints = piece.cells.length * 2;

      if (totalNewLines === 0) {
        playPlaceSound();
        const newScore = score + basePoints;
        setBoard(nextBoard);
        setScore(newScore);
        setCombo(0);
        setPlacementsCount(nextPlacements);

        let updatedTray = nextTray;
        if (nextTray.every((p) => p === null)) {
          const forceGold = nextPlacements % 12 === 0;
          updatedTray = generateSmartTray(nextBoard, newScore, forceGold);
        }
        setTray(updatedTray);

        if (newScore > progress.bestScore) {
          setIsNewRecord(true);
          updateProgress((prev) => ({ ...prev, bestScore: newScore }));
        }

        // Check level win (score goal)
        if (levelConfig && levelConfig.goalType === 'score' && newScore >= levelConfig.target) {
          playLevelUpSound();
          updateProgress((prev) => ({
            ...prev,
            highestLevel: Math.max(prev.highestLevel, currentLevel + 1),
          }));
          scheduleTimeout(() => setScreen('LEVEL_COMPLETE'), 380);
          return true;
        }

        // Check game over
        if (!hasAnyValidMove(nextBoard, updatedTray)) {
          scheduleTimeout(() => setScreen('GAME_OVER'), 420);
        }
        return true;
      }

      // Lines cleared! Trigger celebratory pop sequence
      const nextCombo = combo + 1;
      const clearedSet = new Set<string>();
      const burstCells: { r: number; c: number; color: string; isGolden?: boolean }[] = [];
      let goldenHits = 0;

      rows.forEach((r) => {
        for (let c = 0; c < BOARD_SIZE; c++) clearedSet.add(`${r},${c}`);
      });
      cols.forEach((c) => {
        for (let r = 0; r < BOARD_SIZE; r++) clearedSet.add(`${r},${c}`);
      });

      clearedSet.forEach((key) => {
        const [r, c] = key.split(',').map(Number);
        const cell = nextBoard[r][c];
        if (cell) {
          if (cell.isGolden) goldenHits += 1;
          const style = cell.isGolden ? FRUIT_STYLES.gold : FRUIT_STYLES[cell.kind];
          burstCells.push({
            r,
            c,
            color: style.particle,
            isGolden: cell.isGolden,
          });
        }
      });

      const linePoints = totalNewLines * 20;
      const multiBonus = totalNewLines > 1 ? (totalNewLines - 1) * 15 : 0;
      const comboMultiplier = Math.min(4, nextCombo);
      const goldenBonus = goldenHits * 30;
      const gained = basePoints + (linePoints + multiBonus) * comboMultiplier + goldenBonus;

      const newScore = score + gained;
      const newLines = linesCleared + totalNewLines;
      const newGold = goldCollected + goldenHits;
      const nextHints = Math.min(5, hintsLeft + 1);

      setBoard(nextBoard);
      setClearingKeys(clearedSet);
      setIsBusyClearing(true);
      setNudging(true);
      setParticleBurst({ id: burstCounterRef.current++, cells: burstCells });
      playLineClearSound(nextCombo, goldenHits > 0);

      // Build joyful floating message
      const headline =
        goldenHits > 0
          ? 'Golden Apple!'
          : MULTI_LINE_PRAISES[totalNewLines] ??
            COMBO_PRAISES[Math.min(COMBO_PRAISES.length - 1, nextCombo - 1)];
      const subParts = [`+${gained} pts`];
      if (nextCombo >= 2) subParts.push(`Streak ×${nextCombo}`);
      if (goldenHits > 0) subParts.push(`+${goldenBonus} bonus`);

      pushFloatingMessage(
        headline,
        Math.max(24, Math.min(76, placedCenterX)),
        Math.max(22, Math.min(72, placedCenterY)),
        goldenHits > 0 ? 'gold' : nextCombo >= 2 ? 'combo' : 'normal',
        subParts.join(' · '),
      );

      scheduleTimeout(() => setNudging(false), 190);

      scheduleTimeout(() => {
        const cleaned = cloneBoard(nextBoard);
        clearedSet.forEach((key) => {
          const [r, c] = key.split(',').map(Number);
          cleaned[r][c] = null;
        });

        let updatedTray = nextTray;
        if (nextTray.every((p) => p === null)) {
          updatedTray = generateSmartTray(cleaned, newScore, goldenHits > 0);
        }

        // Occasionally bless a golden apple onto the board in levels mode if goal needs gold
        if (levelConfig && levelConfig.goalType === 'gold') {
          let goldOnBoard = 0;
          for (let r = 0; r < BOARD_SIZE; r++) {
            for (let c = 0; c < BOARD_SIZE; c++) {
              if (cleaned[r][c]?.isGolden) goldOnBoard++;
            }
          }
          if (goldOnBoard === 0 && newGold < levelConfig.target) {
            const empties: CellCoord[] = [];
            for (let r = 0; r < BOARD_SIZE; r++) {
              for (let c = 0; c < BOARD_SIZE; c++) {
                if (!cleaned[r][c]) empties.push({ r, c });
              }
            }
            if (empties.length > 0) {
              const spot = empties[Math.floor(Math.random() * empties.length)];
              cleaned[spot.r][spot.c] = { kind: 'gold', isGolden: true };
            }
          }
        }

        setBoard(cleaned);
        setClearingKeys(new Set());
        setTray(updatedTray);
        setScore(newScore);
        setCombo(nextCombo);
        setLinesCleared(newLines);
        setGoldCollected(newGold);
        setPlacementsCount(nextPlacements);
        setHintsLeft(nextHints);
        setIsBusyClearing(false);

        // Save persistent records
        const beatRecord = newScore > progress.bestScore;
        if (beatRecord) setIsNewRecord(true);
        updateProgress((prev) => ({
          ...prev,
          bestScore: Math.max(prev.bestScore, newScore),
          totalLines: prev.totalLines + totalNewLines,
          totalGold: prev.totalGold + goldenHits,
        }));

        // Check level completion
        if (levelConfig) {
          const won =
            (levelConfig.goalType === 'lines' && newLines >= levelConfig.target) ||
            (levelConfig.goalType === 'score' && newScore >= levelConfig.target) ||
            (levelConfig.goalType === 'gold' && newGold >= levelConfig.target);
          if (won) {
            playLevelUpSound();
            updateProgress((prev) => ({
              ...prev,
              highestLevel: Math.max(prev.highestLevel, currentLevel + 1),
            }));
            scheduleTimeout(() => setScreen('LEVEL_COMPLETE'), 260);
            return;
          }
        }

        // Check game over
        if (!hasAnyValidMove(cleaned, updatedTray)) {
          scheduleTimeout(() => setScreen('GAME_OVER'), 360);
        }
      }, 240);

      return true;
    },
    [
      board,
      combo,
      currentLevel,
      goldCollected,
      hintsLeft,
      isBusyClearing,
      levelConfig,
      linesCleared,
      placementsCount,
      progress.bestScore,
      pushFloatingMessage,
      scheduleTimeout,
      score,
      screen,
      tray,
      updateProgress,
    ],
  );

  // Global pointer tracking for smooth drag-and-drop on mouse, trackpad, and touch
  const isDragging = dragState !== null;
  const boardRefValue = useRef(board);
  const placePieceAtRef = useRef(placePieceAt);
  boardRefValue.current = board;
  placePieceAtRef.current = placePieceAt;

  useEffect(() => {
    if (!isDragging) return;

    const onMove = (e: PointerEvent) => {
      const current = dragStateRef.current;
      if (!current || e.pointerId !== current.pointerId) return;
      const dx = e.clientX - current.startX;
      const dy = e.clientY - current.startY;
      const moved = current.moved || Math.hypot(dx, dy) > 6;

      setDragState((prev) =>
        prev && prev.pointerId === e.pointerId
          ? { ...prev, currentX: e.clientX, currentY: e.clientY, moved }
          : prev,
      );

      if (moved) {
        const pos = getPreviewFromPointer(
          current.piece,
          e.clientX,
          e.clientY,
          e.pointerType,
        );
        setPreviewPos(pos);
      }
    };

    const onUp = (e: PointerEvent) => {
      const current = dragStateRef.current;
      if (!current || e.pointerId !== current.pointerId) return;

      if (current.moved) {
        const pos = getPreviewFromPointer(
          current.piece,
          e.clientX,
          e.clientY,
          e.pointerType,
        );
        if (pos && canPlacePiece(boardRefValue.current, current.piece, pos.r, pos.c)) {
          placePieceAtRef.current(current.pieceIndex, pos.r, pos.c);
          return;
        }
        // Dropped outside board -> keep selected for convenient tap-to-place!
        setDragState(null);
        setPreviewPos(null);
      } else {
        // Short tap -> toggle selection cleanly
        setDragState(null);
        setPreviewPos(null);
        setSelectedPieceIndex((prev) =>
          prev === current.pieceIndex ? null : current.pieceIndex,
        );
      }
    };

    const onCancel = () => {
      setDragState(null);
      setPreviewPos(null);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
  }, [isDragging, getPreviewFromPointer]);

  const handleTrayPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (isBusyClearing || screen !== 'PLAYING') return;
    const piece = tray[index];
    if (!piece) return;
    e.preventDefault();
    playPickupSound();
    setSelectedPieceIndex(index);
    setDragState({
      pieceIndex: index,
      piece,
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      startX: e.clientX,
      startY: e.clientY,
      currentX: e.clientX,
      currentY: e.clientY,
      moved: false,
    });
  };

  const handleCellHover = useCallback(
    (r: number, c: number) => {
      if (dragState || selectedPieceIndex === null) return;
      const piece = tray[selectedPieceIndex];
      if (!piece) return;
      setPreviewPos(getAnchorForCenter(piece, r, c));
    },
    [dragState, selectedPieceIndex, tray],
  );

  const handleCellClick = useCallback(
    (r: number, c: number) => {
      if (dragState || selectedPieceIndex === null) return;
      const piece = tray[selectedPieceIndex];
      if (!piece) return;
      const target = previewPos ?? getAnchorForCenter(piece, r, c);
      if (canPlacePiece(board, piece, target.r, target.c)) {
        placePieceAt(selectedPieceIndex, target.r, target.c);
      } else {
        // Fallback: try centering directly on tapped cell
        const direct = getAnchorForCenter(piece, r, c);
        if (canPlacePiece(board, piece, direct.r, direct.c)) {
          placePieceAt(selectedPieceIndex, direct.r, direct.c);
        } else {
          playSoftErrorSound();
        }
      }
    },
    [board, dragState, placePieceAt, previewPos, selectedPieceIndex, tray],
  );

  const handleUndo = () => {
    if (!undoSnapshot || isBusyClearing || screen !== 'PLAYING') return;
    playUndoSound();
    setBoard(undoSnapshot.board);
    setTray(undoSnapshot.tray);
    setScore(undoSnapshot.score);
    setCombo(undoSnapshot.combo);
    setLinesCleared(undoSnapshot.linesCleared);
    setGoldCollected(undoSnapshot.goldCollected);
    setPlacementsCount(undoSnapshot.placementsCount);
    setHintsLeft(undoSnapshot.hintsLeft);
    setUndoSnapshot(null);
    setSelectedPieceIndex(null);
    setPreviewPos(null);
    setHint(null);
    setConfirmRestart(false);
  };

  const grantHintRefill = useCallback(() => {
    playHintSound();
    setHintsLeft((prev) => prev + 3);
    pushFloatingMessage('+3 Hints!', 50, 44, 'gold', 'Enjoy your cozy helpers');
  }, [pushFloatingMessage]);

  const grantSecondChance = useCallback(() => {
    const nextBoard = cloneBoard(board);
    const clearedSet = new Set<string>();

    // Clear the 2 fullest rows + central cross so plenty of room opens up
    const rowCounts = nextBoard.map((row, r) => ({
      r,
      count: row.filter(Boolean).length,
    }));
    const colCounts = Array.from({ length: BOARD_SIZE }, (_, c) => ({
      c,
      count: nextBoard.filter((row) => row[c] !== null).length,
    }));
    rowCounts.sort((a, b) => b.count - a.count);
    colCounts.sort((a, b) => b.count - a.count);

    rowCounts.slice(0, 2).forEach(({ r }) => {
      for (let c = 0; c < BOARD_SIZE; c++) clearedSet.add(`${r},${c}`);
    });
    colCounts.slice(0, 1).forEach(({ c }) => {
      for (let r = 0; r < BOARD_SIZE; r++) clearedSet.add(`${r},${c}`);
    });

    const burstCells: { r: number; c: number; color: string; isGolden?: boolean }[] = [];
    clearedSet.forEach((key) => {
      const [r, c] = key.split(',').map(Number);
      const cell = nextBoard[r][c];
      if (cell) {
        const style = cell.isGolden ? FRUIT_STYLES.gold : FRUIT_STYLES[cell.kind];
        burstCells.push({ r, c, color: style.particle, isGolden: true });
      }
      nextBoard[r][c] = null;
    });

    const freshTray = generateSmartTray(nextBoard, score, true);
    setBoard(nextBoard);
    setTray(freshTray);
    setReviveUsed(true);
    setSelectedPieceIndex(null);
    setPreviewPos(null);
    setHint(null);
    setScreen('PLAYING');
    setParticleBurst({ id: burstCounterRef.current++, cells: burstCells });
    playLineClearSound(3, true);
    pushFloatingMessage('Second Chance!', 50, 46, 'gold', 'Keep playing');
  }, [board, pushFloatingMessage, score]);

  const requestRewardedAd = useCallback(
    async (reward: 'hints' | 'revive') => {
      if (isLoadingAd) return;
      setIsLoadingAd(true);
      try {
        const result = await showNativeRewardedAd();
        if (result === 'PREVIEW') {
          setPendingAdReward(reward);
        } else if (result === 'REWARDED') {
          if (reward === 'hints') grantHintRefill();
          else grantSecondChance();
        } else if (result === 'UNAVAILABLE') {
          playSoftErrorSound();
          pushFloatingMessage('Ad unavailable right now', 50, 48, 'normal');
        }
      } finally {
        setIsLoadingAd(false);
      }
    },
    [grantHintRefill, grantSecondChance, isLoadingAd, pushFloatingMessage],
  );

  const handleHint = () => {
    if (isBusyClearing || screen !== 'PLAYING') return;
    if (hintsLeft <= 0) {
      requestRewardedAd('hints');
      return;
    }
    const best = findBestHint(board, tray);
    if (!best) {
      playSoftErrorSound();
      return;
    }
    playHintSound();
    setHint(best);
    setSelectedPieceIndex(best.pieceIndex);
    setPreviewPos(null);
    setHintsLeft((prev) => Math.max(0, prev - 1));
    pushFloatingMessage(
      best.linesCleared > 0 ? 'Clear a line here!' : 'Fits nicely here!',
      ((best.c + 1) / BOARD_SIZE) * 100,
      Math.max(20, (best.r / BOARD_SIZE) * 100),
      'gold',
    );
  };

  const handleRestartClick = () => {
    if (score >= 60 && !confirmRestart && screen === 'PLAYING') {
      setConfirmRestart(true);
      scheduleTimeout(() => setConfirmRestart(false), 3200);
      return;
    }
    startGame(mode, currentLevel);
  };

  // Keyboard accessibility: Escape cancels piece selection
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedPieceIndex(null);
        setPreviewPos(null);
        setDragState(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (screen === 'TITLE_MENU') {
    return (
      <>
        <TitleScreen
          progress={progress}
          onStart={(selectedMode) => startGame(selectedMode)}
          onToggleSound={toggleSound}
          onOpenPrivacy={() => setShowPrivacy(true)}
        />
        {showPrivacy && (
          <PrivacyPolicyModal onClose={() => setShowPrivacy(false)} />
        )}
      </>
    );
  }

  const goalInfo = levelConfig
    ? getGoalProgressText(levelConfig, score, linesCleared, goldCollected)
    : null;

  const hintPiece = hint ? (tray[hint.pieceIndex] ?? null) : null;

  return (
    <div
      className={`relative h-dvh w-full wood-surface flex flex-col items-center overflow-hidden ${
        bannerActive ? 'pb-[60px]' : ''
      }`}
    >
      {/* Clean top bar with single-line controls */}
      <header className="w-full max-w-[680px] px-3 sm:px-5 pt-2.5 sm:pt-3.5 pb-1.5 flex items-center justify-between gap-3 shrink-0">
        <button
          type="button"
          onClick={() => {
            clearScheduledTimers();
            setScreen('TITLE_MENU');
          }}
          className="min-h-[44px] px-3 sm:px-3.5 rounded-xl bg-[#fbf8f1]/95 hover:bg-[#fbf8f1] text-[#241b14] shadow-sm flex items-center gap-2 transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
          aria-label="Back to main menu"
        >
          <Home className="w-5 h-5 text-[#1f5c3f]" />
          <span className="font-display font-bold text-lg hidden sm:inline">
            Golden Orchard
          </span>
        </button>

        {/* Unboxed numeric score summary (Zero-Pill discipline) */}
        <div className="px-4 py-1.5 rounded-2xl bg-[#fbf8f1]/95 shadow-sm flex items-center gap-3 sm:gap-4 tabular-nums">
          <div className="flex flex-col items-center leading-none">
            <span className="text-[11px] font-medium text-[#6b5948]">Score</span>
            <span className="text-xl sm:text-2xl font-bold text-[#1f5c3f]">
              {score}
            </span>
          </div>
          <div className="w-px h-7 bg-[#dfd4bf]" aria-hidden="true" />
          <div className="flex flex-col items-center leading-none">
            <span className="text-[11px] font-medium text-[#6b5948]">Best</span>
            <span className="text-xl sm:text-2xl font-bold text-[#241b14]">
              {progress.bestScore}
            </span>
          </div>
          {combo >= 2 && (
            <>
              <div className="w-px h-7 bg-[#dfd4bf]" aria-hidden="true" />
              <div className="flex flex-col items-center leading-none">
                <span className="text-[11px] font-medium text-[#9e6900]">Streak</span>
                <span className="text-xl sm:text-2xl font-bold text-[#b87b00]">
                  ×{combo}
                </span>
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={toggleSound}
          aria-label={progress.soundEnabled ? 'Mute sound' : 'Turn sound on'}
          className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-[#fbf8f1]/95 hover:bg-[#fbf8f1] text-[#241b14] shadow-sm flex items-center justify-center gap-1.5 text-sm font-semibold transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
        >
          {progress.soundEnabled ? (
            <Volume2 className="w-5 h-5 text-[#1f5c3f]" />
          ) : (
            <VolumeX className="w-5 h-5 text-[#7a6857]" />
          )}
        </button>
      </header>

      {/* Main play column: centered cleanly inside 100dvh */}
      <main className="flex-1 w-full max-w-[540px] px-3 sm:px-4 pb-3 flex flex-col items-center justify-center gap-2.5 sm:gap-3 min-h-0">
        {/* Level goal strip (shown only in Levels mode) */}
        {levelConfig && goalInfo && (
          <div className="w-full max-w-[min(92vw,calc(100dvh-290px),460px)] px-4 py-2 rounded-2xl bg-[#fbf8f1]/95 shadow-sm flex flex-col gap-1.5 shrink-0">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="font-semibold text-[#241b14] truncate">
                Level {levelConfig.level} · {levelConfig.titlePl}
              </span>
              <span className="font-bold text-[#1f5c3f] tabular-nums whitespace-nowrap shrink-0">
                {goalInfo.label}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#e4dac5] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2a8754] transition-all duration-300"
                style={{ width: `${goalInfo.pct}%` }}
              />
            </div>
          </div>
        )}

        {/* Proud 8×8 wooden game board */}
        <div
          className={`w-full shrink-0 ${
            levelConfig
              ? 'max-w-[min(92vw,calc(100dvh-290px),460px)]'
              : 'max-w-[min(92vw,calc(100dvh-235px),490px)]'
          }`}
        >
          <GameBoard
            board={board}
            boardRef={boardRef}
            activePiece={activePiece}
            activePieceIndex={activePieceIndex}
            previewPos={previewPos}
            clearingKeys={clearingKeys}
            hint={hint}
            hintPiece={hintPiece}
            floatingMessages={floatingMessages}
            particleBurst={particleBurst}
            nudging={nudging}
            onCellClick={handleCellClick}
            onCellHover={handleCellHover}
            onBoardLeave={() => {
              if (!dragState) setPreviewPos(null);
            }}
          />
        </div>

        {/* 3-piece wooden tray */}
        <section
          aria-label="Available blocks"
          className={`w-full ${
            levelConfig
              ? 'max-w-[min(92vw,calc(100dvh-290px),460px)]'
              : 'max-w-[min(92vw,calc(100dvh-235px),490px)]'
          } rounded-[20px] bg-[#fbf8f1]/95 shadow-[0_14px_30px_-14px_rgba(34,20,10,0.45)] border border-[#dfd2b8] p-2 sm:p-2.5 grid grid-cols-3 gap-2 shrink-0`}
        >
          {tray.map((piece, idx) => {
            const isSelected = selectedPieceIndex === idx && !dragState?.moved;
            const isBeingDragged = dragState?.pieceIndex === idx && dragState.moved;
            const fits = pieceCanFit[idx];

            // Scale tray preview neatly inside its slot
            const trayCellSize = piece
              ? Math.max(
                  14,
                  Math.min(
                    24,
                    Math.floor(78 / Math.max(piece.rows, piece.cols)),
                  ),
                )
              : 20;

            return (
              <div
                key={piece ? piece.id : `empty_${idx}`}
                className="relative h-[86px] sm:h-[96px] flex items-center justify-center rounded-[14px]"
              >
                {piece ? (
                  <button
                    type="button"
                    onPointerDown={(e) => handleTrayPointerDown(e, idx)}
                    aria-label={`Piece ${idx + 1}: ${FRUIT_STYLES[piece.kind].namePl}${
                      piece.hasGolden ? ' with golden apple' : ''
                    }${!fits ? ' (cannot fit right now)' : ''}`}
                    className={`w-full h-full rounded-[14px] flex items-center justify-center transition-all touch-none cursor-grab active:cursor-grabbing ${
                      isSelected
                        ? 'bg-[#fff2c6] ring-[3px] ring-[#d99710] -translate-y-1 shadow-md'
                        : 'hover:bg-[#f2e9d6]'
                    } ${isBeingDragged ? 'opacity-20 scale-95' : 'opacity-100'}`}
                  >
                    <PiecePreview
                      piece={piece}
                      cellSize={trayCellSize}
                      gap={2}
                      dimmed={!fits}
                    />
                  </button>
                ) : (
                  <div
                    className="w-10 h-10 rounded-full border-2 border-dashed border-[#dfd4bf]/70"
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </section>

        {/* Big, plain-language helper controls for kids and seniors */}
        <nav
          aria-label="Helpers and controls"
          className={`w-full ${
            levelConfig
              ? 'max-w-[min(92vw,calc(100dvh-290px),460px)]'
              : 'max-w-[min(92vw,calc(100dvh-235px),490px)]'
          } grid grid-cols-3 gap-2 shrink-0`}
        >
          <button
            type="button"
            onClick={handleUndo}
            disabled={!undoSnapshot || isBusyClearing}
            className="min-h-[46px] px-2.5 rounded-xl bg-[#fbf8f1]/95 hover:bg-[#fbf8f1] disabled:opacity-45 disabled:cursor-not-allowed text-[#241b14] text-sm sm:text-base font-semibold shadow-sm flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Undo2 className="w-4 h-4 sm:w-5 sm:h-5 text-[#5c4b3b]" />
            <span>Undo</span>
          </button>

          <button
            type="button"
            onClick={handleHint}
            disabled={isBusyClearing || isLoadingAd}
            className={`min-h-[46px] px-2.5 rounded-xl shadow-sm flex items-center justify-center gap-1.5 text-sm sm:text-base font-semibold transition-all active:scale-95 cursor-pointer whitespace-nowrap disabled:opacity-55 ${
              hintsLeft > 0
                ? 'bg-[#fff2c2] hover:bg-[#ffe899] text-[#6b4600]'
                : 'bg-[#e6f3ec] hover:bg-[#d5ebde] text-[#1f5c3f]'
            }`}
          >
            {hintsLeft > 0 ? (
              <>
                <Lightbulb className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                <span className="tabular-nums">Hint ({hintsLeft})</span>
              </>
            ) : (
              <>
                <PlayCircle className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                <span>+3 Hints</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleRestartClick}
            className={`min-h-[46px] px-2.5 rounded-xl shadow-sm flex items-center justify-center gap-1.5 text-sm sm:text-base font-semibold transition-all active:scale-95 cursor-pointer whitespace-nowrap ${
              confirmRestart
                ? 'bg-[#c93b3b] hover:bg-[#a82c2c] text-white'
                : 'bg-[#fbf8f1]/95 hover:bg-[#fbf8f1] text-[#241b14]'
            }`}
          >
            <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>{confirmRestart ? 'Sure?' : 'Restart'}</span>
          </button>
        </nav>
      </main>

      {/* Dragged piece floating smoothly under the pointer */}
      {dragState && dragState.moved && (
        <div
          className="fixed z-50 pointer-events-none"
          style={{
            left: dragState.currentX,
            top: dragState.currentY - (dragState.pointerType === 'touch' ? 70 : 12),
            transform: 'translate(-50%, -50%) scale(1.04)',
          }}
        >
          <PiecePreview
            piece={dragState.piece}
            cellSize={Math.min(54, Math.max(30, boardCellSize * 0.94))}
            gap={5}
          />
        </div>
      )}

      {/* Level Complete Modal */}
      {screen === 'LEVEL_COMPLETE' && levelConfig && (
        <div className="fixed inset-0 z-40 bg-[#24160a]/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="paper-panel w-full max-w-[420px] rounded-[28px] p-7 text-center border border-[#dfd2b8] animate-pop-in">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#fff2c2] text-[#c48300] flex items-center justify-center mb-3">
              <Star className="w-9 h-9 fill-current" />
            </div>
            <h2 className="font-display text-3xl font-bold text-[#241b14]">
              Level {levelConfig.level} Complete!
            </h2>
            <p className="mt-2 text-base text-[#5c4b3b]">
              Lovely harvest! You scored{' '}
              <strong className="text-[#1f5c3f] tabular-nums">{score} pts</strong>.
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={async () => {
                  await maybeShowInterstitial();
                  startGame('levels', currentLevel + 1);
                }}
                className="min-h-[56px] w-full rounded-2xl bg-[#1f5c3f] hover:bg-[#174931] text-white text-lg font-bold shadow-md flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95"
              >
                <span>Next Level</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setScreen('TITLE_MENU')}
                className="min-h-[48px] w-full rounded-xl bg-[#e9dfcc] hover:bg-[#dfd3bc] text-[#241b14] text-base font-semibold cursor-pointer transition-colors"
              >
                Back to Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Modal */}
      {screen === 'GAME_OVER' && (
        <div className="fixed inset-0 z-40 bg-[#24160a]/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="paper-panel w-full max-w-[420px] rounded-[28px] p-7 text-center border border-[#dfd2b8] animate-pop-in">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#fff2c2] text-[#c48300] flex items-center justify-center mb-3">
              <Trophy className="w-9 h-9" />
            </div>
            <h2 className="font-display text-3xl font-bold text-[#241b14]">
              {isNewRecord ? 'New Best Score!' : 'Out of Space'}
            </h2>
            <p className="mt-2 text-base text-[#5c4b3b]">
              {isNewRecord
                ? 'Bravo! That is your highest score in Golden Orchard.'
                : 'Great round! Ready to play another one?'}
            </p>

            <div className="mt-5 py-4 border-y border-[#e1d6c1] flex items-center justify-around tabular-nums">
              <div>
                <div className="text-xs font-medium text-[#6b5948]">Score</div>
                <div className="text-3xl font-bold text-[#1f5c3f]">{score}</div>
              </div>
              <div className="w-px h-10 bg-[#dfd4bf]" aria-hidden="true" />
              <div>
                <div className="text-xs font-medium text-[#6b5948]">Best</div>
                <div className="text-3xl font-bold text-[#241b14]">
                  {progress.bestScore}
                </div>
              </div>
              <div className="w-px h-10 bg-[#dfd4bf]" aria-hidden="true" />
              <div>
                <div className="text-xs font-medium text-[#6b5948]">Lines</div>
                <div className="text-3xl font-bold text-[#241b14]">
                  {linesCleared}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              {!reviveUsed && (
                <button
                  type="button"
                  disabled={isLoadingAd}
                  onClick={() => requestRewardedAd('revive')}
                  className="min-h-[56px] w-full rounded-2xl bg-[#d99710] hover:bg-[#be8209] disabled:opacity-55 text-white text-lg font-bold shadow-md flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95"
                >
                  <PlayCircle className="w-5 h-5" />
                  <span>Second Chance (Ad)</span>
                </button>
              )}
              <button
                type="button"
                onClick={async () => {
                  await maybeShowInterstitial();
                  startGame(mode, currentLevel);
                }}
                className={`min-h-[54px] w-full rounded-2xl text-lg font-bold flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95 ${
                  reviveUsed
                    ? 'bg-[#1f5c3f] hover:bg-[#174931] text-white shadow-md'
                    : 'bg-[#e9dfcc] hover:bg-[#dfd3bc] text-[#241b14]'
                }`}
              >
                <RotateCcw className="w-5 h-5" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={() => setScreen('TITLE_MENU')}
                className="min-h-[48px] w-full rounded-xl bg-[#e9dfcc] hover:bg-[#dfd3bc] text-[#241b14] text-base font-semibold cursor-pointer transition-colors"
              >
                Back to Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Web preview dialog for rewarded ads (real AdMob runs on Android) */}
      {pendingAdReward && (
        <AdPreviewModal
          rewardLabel={
            pendingAdReward === 'hints'
              ? '+3 Hints'
              : 'Second Chance (Clear Space)'
          }
          onCancel={() => setPendingAdReward(null)}
          onComplete={() => {
            const reward = pendingAdReward;
            setPendingAdReward(null);
            if (reward === 'hints') grantHintRefill();
            else grantSecondChance();
          }}
        />
      )}

      {showPrivacy && (
        <PrivacyPolicyModal onClose={() => setShowPrivacy(false)} />
      )}
    </div>
  );
}
