import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BOARD_SIZE,
  BoardGrid,
  BuddyId,
  CellCoord,
  FloatingMessage,
  FRUIT_STYLES,
  FruitKind,
  GameMode,
  GameScreen,
  HintMove,
  LevelConfig,
  MAX_LEVEL,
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
  ACHIEVEMENTS,
  BUDDIES,
  buildLevelBoard,
  POWERUP_COSTS,
} from './game/worlds';
import {
  playCoinSound,
  playGiftSound,
  playHammerSound,
  playHintSound,
  playLevelUpSound,
  playLineClearSound,
  playPickupSound,
  playPlaceSound,
  playShuffleSound,
  playSoftErrorSound,
  playUndoSound,
  setSoundEnabled,
} from './game/audio';
import { getTodayKey, loadProgress, saveProgress } from './game/storage';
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
import { BuddyIcon } from './components/BuddyIcon';
import { LevelMapModal } from './components/LevelMapModal';
import { RewardsModal } from './components/RewardsModal';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { AdPreviewModal } from './components/AdPreviewModal';
import {
  ArrowRight,
  Coins,
  Crown,
  Hammer,
  Home,
  Lightbulb,
  Map,
  PlayCircle,
  RefreshCw,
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

function createEmptyFruitCounts(): Record<FruitKind, number> {
  return {
    apple: 0,
    lemon: 0,
    leaf: 0,
    berry: 0,
    plum: 0,
    orange: 0,
    gold: 0,
  };
}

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
  fruitCollected: Record<FruitKind, number>,
  maxComboInRound: number,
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
      label: `${current} / ${config.target} gold`,
      pct: Math.min(100, Math.round((current / config.target) * 100)),
    };
  }
  if (config.goalType === 'fruit' && config.targetFruit) {
    const current = Math.min(config.target, fruitCollected[config.targetFruit] ?? 0);
    const name = FRUIT_STYLES[config.targetFruit].namePl;
    return {
      current,
      target: config.target,
      label: `${current} / ${config.target} ${name}s`,
      pct: Math.min(100, Math.round((current / config.target) * 100)),
    };
  }
  if (config.goalType === 'combo') {
    const current = Math.min(config.target, maxComboInRound);
    return {
      current,
      target: config.target,
      label: `Streak ×${current} / ×${config.target}`,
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

function isGoalReached(
  config: LevelConfig,
  score: number,
  linesCleared: number,
  goldCollected: number,
  fruitCollected: Record<FruitKind, number>,
  maxComboInRound: number,
): boolean {
  if (config.goalType === 'lines') return linesCleared >= config.target;
  if (config.goalType === 'score') return score >= config.target;
  if (config.goalType === 'gold') return goldCollected >= config.target;
  if (config.goalType === 'fruit' && config.targetFruit) {
    return (fruitCollected[config.targetFruit] ?? 0) >= config.target;
  }
  if (config.goalType === 'combo') return maxComboInRound >= config.target;
  return false;
}

export default function App() {
  const [progress, setProgress] = useState<SavedProgress>(() => {
    const loaded = loadProgress();
    setSoundEnabled(loaded.soundEnabled);
    return loaded;
  });

  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [mode, setMode] = useState<GameMode>('levels');
  const [currentLevel, setCurrentLevel] = useState<number>(progress.highestLevel);

  const [board, setBoard] = useState<BoardGrid>(() => createEmptyBoard());
  const [tray, setTray] = useState<(Piece | null)[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxComboInRound, setMaxComboInRound] = useState(0);
  const [linesCleared, setLinesCleared] = useState(0);
  const [goldCollected, setGoldCollected] = useState(0);
  const [fruitCollected, setFruitCollected] = useState<Record<FruitKind, number>>(
    createEmptyFruitCounts,
  );
  const [placementsCount, setPlacementsCount] = useState(0);
  const [hintsLeft, setHintsLeft] = useState(3);
  const [undoSnapshot, setUndoSnapshot] = useState<UndoSnapshot | null>(null);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [earnedStars, setEarnedStars] = useState(0);
  const [earnedCoinsOnWin, setEarnedCoinsOnWin] = useState(0);
  const [newBadgeTitle, setNewBadgeTitle] = useState<string | null>(null);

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
  const [hammerMode, setHammerMode] = useState(false);

  const [reviveUsed, setReviveUsed] = useState(false);
  const [bannerActive, setBannerActive] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showLevelMap, setShowLevelMap] = useState(false);
  const [showRewards, setShowRewards] = useState(false);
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

  const dailyReady = progress.lastDailyClaim !== getTodayKey();

  // Initialize AdMob SDK once on startup (no-op on web preview)
  useEffect(() => {
    initializeAds().catch(() => {});
  }, []);

  // Show bottom adaptive banner strictly during active gameplay on native Android/iOS
  useEffect(() => {
    let active = true;
    if (screen === 'PLAYING' && !showLevelMap && !showRewards) {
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
  }, [screen, showLevelMap, showRewards]);

  // Clean up scheduled timers on unmount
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
        const nextBase = updater(prev);

        // Automatically award any newly unlocked achievements + bonus coins!
        const totalStars = Object.values(nextBase.levelStars).reduce(
          (sum, s) => sum + s,
          0,
        );
        const already = new Set(nextBase.unlockedAchievements);
        let bonusCoins = 0;
        let firstNewTitle: string | null = null;
        const nextAchievements = [...nextBase.unlockedAchievements];

        for (const ach of ACHIEVEMENTS) {
          if (already.has(ach.id)) continue;
          const val =
            ach.metric === 'lines'
              ? nextBase.totalLines
              : ach.metric === 'gold'
                ? nextBase.totalGold
                : ach.metric === 'level'
                  ? nextBase.highestLevel
                  : ach.metric === 'combo'
                    ? nextBase.maxComboEver
                    : ach.metric === 'stars'
                      ? totalStars
                      : nextBase.unlockedBuddies.length;
          if (val >= ach.target) {
            nextAchievements.push(ach.id);
            bonusCoins += ach.coinBonus;
            if (!firstNewTitle) firstNewTitle = `${ach.title} (+${ach.coinBonus} coins)`;
          }
        }

        const finalNext =
          bonusCoins > 0
            ? {
                ...nextBase,
                coins: nextBase.coins + bonusCoins,
                unlockedAchievements: nextAchievements,
              }
            : nextBase;

        saveProgress(finalNext);
        setSoundEnabled(finalNext.soundEnabled);

        if (firstNewTitle) {
          setNewBadgeTitle(firstNewTitle);
          window.setTimeout(() => setNewBadgeTitle(null), 3200);
        }
        return finalNext;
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

  const handleClaimDaily = useCallback(() => {
    if (!dailyReady) return;
    playGiftSound();
    setHintsLeft((h) => h + 2);
    updateProgress((prev) => ({
      ...prev,
      coins: prev.coins + 50,
      lastDailyClaim: getTodayKey(),
    }));
  }, [dailyReady, updateProgress]);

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
      const lvl = Math.max(
        1,
        Math.min(MAX_LEVEL, levelNumber ?? progress.highestLevel),
      );
      const cfg = targetMode === 'levels' ? getLevelConfig(lvl) : null;

      const freshBoard = cfg
        ? buildLevelBoard(cfg)
        : createSeededBoard(6, 1);
      const freshTray = generateSmartTray(freshBoard, 0, false);

      setMode(targetMode);
      setCurrentLevel(lvl);
      setBoard(freshBoard);
      setTray(freshTray);
      setScore(0);
      setCombo(0);
      setMaxComboInRound(0);
      setLinesCleared(0);
      setGoldCollected(0);
      setFruitCollected(createEmptyFruitCounts());
      setPlacementsCount(0);
      setHintsLeft((prev) => Math.max(3, Math.min(5, prev)));
      setUndoSnapshot(null);
      setIsNewRecord(false);
      setEarnedStars(0);
      setEarnedCoinsOnWin(0);
      setSelectedPieceIndex(null);
      setDragState(null);
      setPreviewPos(null);
      setClearingKeys(new Set());
      setHint(null);
      setFloatingMessages([]);
      setConfirmRestart(false);
      setIsBusyClearing(false);
      setHammerMode(false);
      setReviveUsed(false);
      setPendingAdReward(null);
      setShowLevelMap(false);
      setScreen('PLAYING');
    },
    [clearScheduledTimers, progress.highestLevel],
  );

  const handleLevelWin = useCallback(
    (
      cfg: LevelConfig,
      finalPlacements: number,
      finalScore: number,
      finalLines: number,
      finalGold: number,
      finalCombo: number,
    ) => {
      playLevelUpSound();
      const stars =
        finalPlacements <= cfg.threeStarMoves
          ? 3
          : finalPlacements <= cfg.threeStarMoves + 7
            ? 2
            : 1;
      const prevStars = progress.levelStars[cfg.level] ?? 0;
      const reward = prevStars === 0 ? cfg.coinReward : Math.round(cfg.coinReward * 0.45);

      setEarnedStars(stars);
      setEarnedCoinsOnWin(reward);

      updateProgress((prev) => ({
        ...prev,
        bestScore: Math.max(prev.bestScore, finalScore),
        highestLevel: Math.min(
          MAX_LEVEL,
          Math.max(prev.highestLevel, cfg.level + 1),
        ),
        coins: prev.coins + reward,
        maxComboEver: Math.max(prev.maxComboEver, finalCombo),
        levelStars: {
          ...prev.levelStars,
          [cfg.level]: Math.max(prev.levelStars[cfg.level] ?? 0, stars),
        },
      }));

      // Celebratory confetti burst across the board center
      const confetti: { r: number; c: number; color: string; isGolden?: boolean }[] = [];
      for (let i = 0; i < 12; i++) {
        confetti.push({
          r: 1 + (i % 6),
          c: 1 + ((i * 2) % 6),
          color: ['#FFD859', '#56BA80', '#F26464', '#5A9BE0', '#F59342'][i % 5],
          isGolden: true,
        });
      }
      setParticleBurst({ id: burstCounterRef.current++, cells: confetti });
      scheduleTimeout(() => setScreen('LEVEL_COMPLETE'), 340);
    },
    [goldCollected, linesCleared, progress.levelStars, scheduleTimeout, updateProgress],
  );

  const activePieceIndex = dragState ? dragState.pieceIndex : selectedPieceIndex;
  const activePiece =
    activePieceIndex !== null ? (tray[activePieceIndex] ?? null) : null;

  const boardCellSize = useMemo(() => {
    const gap = 6;
    const innerPad = 14;
    return Math.max(
      24,
      (boardPixelSize - innerPad - gap * (BOARD_SIZE - 1)) / BOARD_SIZE,
    );
  }, [boardPixelSize]);

  const pieceCanFit = useMemo(
    () => tray.map((p) => (p ? canPieceFitAnywhere(board, p) : false)),
    [board, tray],
  );

  const getPreviewFromPointer = useCallback(
    (
      piece: Piece,
      clientX: number,
      clientY: number,
      pointerType: string,
    ): CellCoord | null => {
      if (!boardRef.current) return null;
      const rect = boardRef.current.getBoundingClientRect();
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

      setUndoSnapshot({
        board: cloneBoard(board),
        tray: tray.map((p) => (p ? { ...p } : null)),
        score,
        combo,
        linesCleared,
        goldCollected,
        fruitCollected: { ...fruitCollected },
        maxComboInRound,
        placementsCount,
        hintsLeft,
      });
      setConfirmRestart(false);
      setHint(null);
      setHammerMode(false);
      setSelectedPieceIndex(null);
      setDragState(null);
      setPreviewPos(null);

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
          const forceGold = nextPlacements % 10 === 0;
          updatedTray = generateSmartTray(nextBoard, newScore, forceGold);
        }
        setTray(updatedTray);

        if (newScore > progress.bestScore) {
          setIsNewRecord(true);
          updateProgress((prev) => ({ ...prev, bestScore: newScore }));
        }

        if (
          levelConfig &&
          isGoalReached(
            levelConfig,
            newScore,
            linesCleared,
            goldCollected,
            fruitCollected,
            maxComboInRound,
          )
        ) {
          handleLevelWin(
            levelConfig,
            nextPlacements,
            newScore,
            linesCleared,
            goldCollected,
            maxComboInRound,
          );
          return true;
        }

        if (!hasAnyValidMove(nextBoard, updatedTray)) {
          scheduleTimeout(() => setScreen('GAME_OVER'), 420);
        }
        return true;
      }

      // Lines cleared!
      const nextCombo = combo + 1;
      const nextMaxCombo = Math.max(maxComboInRound, nextCombo);
      const clearedSet = new Set<string>();
      const burstCells: { r: number; c: number; color: string; isGolden?: boolean }[] = [];
      let goldenHits = 0;
      const nextFruitCounts = { ...fruitCollected };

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
          nextFruitCounts[cell.kind] = (nextFruitCounts[cell.kind] ?? 0) + 1;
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
      const gained =
        basePoints + (linePoints + multiBonus) * comboMultiplier + goldenBonus;
      const coinsGained = goldenHits * 2 + (totalNewLines >= 2 ? 3 : 1);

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

      const headline =
        goldenHits > 0
          ? 'Golden Apple!'
          : MULTI_LINE_PRAISES[totalNewLines] ??
            COMBO_PRAISES[Math.min(COMBO_PRAISES.length - 1, nextCombo - 1)];
      const subParts = [`+${gained} pts`];
      if (nextCombo >= 2) subParts.push(`Streak ×${nextCombo}`);
      subParts.push(`+${coinsGained} coin${coinsGained > 1 ? 's' : ''}`);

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

        // Keep at least one golden apple on the board during gold-goal levels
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
        setMaxComboInRound(nextMaxCombo);
        setLinesCleared(newLines);
        setGoldCollected(newGold);
        setFruitCollected(nextFruitCounts);
        setPlacementsCount(nextPlacements);
        setHintsLeft(nextHints);
        setIsBusyClearing(false);

        if (newScore > progress.bestScore) setIsNewRecord(true);
        updateProgress((prev) => ({
          ...prev,
          bestScore: Math.max(prev.bestScore, newScore),
          totalLines: prev.totalLines + totalNewLines,
          totalGold: prev.totalGold + goldenHits,
          coins: prev.coins + coinsGained,
          maxComboEver: Math.max(prev.maxComboEver, nextMaxCombo),
        }));

        if (
          levelConfig &&
          isGoalReached(
            levelConfig,
            newScore,
            newLines,
            newGold,
            nextFruitCounts,
            nextMaxCombo,
          )
        ) {
          handleLevelWin(
            levelConfig,
            nextPlacements,
            newScore,
            newLines,
            newGold,
            nextMaxCombo,
          );
          return;
        }

        if (!hasAnyValidMove(cleaned, updatedTray)) {
          scheduleTimeout(() => setScreen('GAME_OVER'), 360);
        }
      }, 240);

      return true;
    },
    [
      board,
      combo,
      fruitCollected,
      goldCollected,
      handleLevelWin,
      hintsLeft,
      isBusyClearing,
      levelConfig,
      linesCleared,
      maxComboInRound,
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

  // Smooth drag-and-drop pointer tracking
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
        setDragState(null);
        setPreviewPos(null);
      } else {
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
    setHammerMode(false);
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
      if (dragState || hammerMode || selectedPieceIndex === null) return;
      const piece = tray[selectedPieceIndex];
      if (!piece) return;
      setPreviewPos(getAnchorForCenter(piece, r, c));
    },
    [dragState, hammerMode, selectedPieceIndex, tray],
  );

  const handleCellClick = useCallback(
    (r: number, c: number) => {
      // Pop Hammer action: pop any single occupied tile!
      if (hammerMode) {
        const targetCell = board[r][c];
        if (!targetCell) {
          playSoftErrorSound();
          return;
        }
        const nextBoard = cloneBoard(board);
        nextBoard[r][c] = null;
        const style = targetCell.isGolden
          ? FRUIT_STYLES.gold
          : FRUIT_STYLES[targetCell.kind];
        const nextFruitCounts = { ...fruitCollected };
        nextFruitCounts[targetCell.kind] =
          (nextFruitCounts[targetCell.kind] ?? 0) + 1;
        const newGold = goldCollected + (targetCell.isGolden ? 1 : 0);

        setBoard(nextBoard);
        setFruitCollected(nextFruitCounts);
        setGoldCollected(newGold);
        setHammerMode(false);
        setParticleBurst({
          id: burstCounterRef.current++,
          cells: [{ r, c, color: style.particle, isGolden: true }],
        });
        playHammerSound();
        pushFloatingMessage(
          'Pop!',
          ((c + 0.5) / BOARD_SIZE) * 100,
          Math.max(20, ((r + 0.5) / BOARD_SIZE) * 100),
          'gold',
        );

        updateProgress((prev) => ({
          ...prev,
          hammerCharges: Math.max(0, prev.hammerCharges - 1),
          totalGold: prev.totalGold + (targetCell.isGolden ? 1 : 0),
        }));

        if (
          levelConfig &&
          isGoalReached(
            levelConfig,
            score,
            linesCleared,
            newGold,
            nextFruitCounts,
            maxComboInRound,
          )
        ) {
          handleLevelWin(
            levelConfig,
            placementsCount,
            score,
            linesCleared,
            newGold,
            maxComboInRound,
          );
        }
        return;
      }

      if (dragState || selectedPieceIndex === null) return;
      const piece = tray[selectedPieceIndex];
      if (!piece) return;
      const target = previewPos ?? getAnchorForCenter(piece, r, c);
      if (canPlacePiece(board, piece, target.r, target.c)) {
        placePieceAt(selectedPieceIndex, target.r, target.c);
      } else {
        const direct = getAnchorForCenter(piece, r, c);
        if (canPlacePiece(board, piece, direct.r, direct.c)) {
          placePieceAt(selectedPieceIndex, direct.r, direct.c);
        } else {
          playSoftErrorSound();
        }
      }
    },
    [
      board,
      dragState,
      fruitCollected,
      goldCollected,
      hammerMode,
      handleLevelWin,
      levelConfig,
      linesCleared,
      maxComboInRound,
      placementsCount,
      placePieceAt,
      previewPos,
      pushFloatingMessage,
      score,
      selectedPieceIndex,
      tray,
      updateProgress,
    ],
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
    setFruitCollected(undoSnapshot.fruitCollected);
    setMaxComboInRound(undoSnapshot.maxComboInRound);
    setPlacementsCount(undoSnapshot.placementsCount);
    setHintsLeft(undoSnapshot.hintsLeft);
    setUndoSnapshot(null);
    setSelectedPieceIndex(null);
    setPreviewPos(null);
    setHint(null);
    setHammerMode(false);
    setConfirmRestart(false);
  };

  const handleToggleHammer = () => {
    if (isBusyClearing || screen !== 'PLAYING') return;
    if (hammerMode) {
      setHammerMode(false);
      return;
    }
    const hasTile = board.some((row) => row.some(Boolean));
    if (!hasTile) {
      playSoftErrorSound();
      return;
    }
    if (progress.hammerCharges > 0) {
      setHammerMode(true);
      setSelectedPieceIndex(null);
      setPreviewPos(null);
      pushFloatingMessage('Tap any fruit to pop!', 50, 16, 'gold');
    } else if (progress.coins >= POWERUP_COSTS.hammer) {
      playCoinSound();
      updateProgress((prev) => ({
        ...prev,
        coins: prev.coins - POWERUP_COSTS.hammer,
        hammerCharges: prev.hammerCharges + 1,
      }));
      setHammerMode(true);
      setSelectedPieceIndex(null);
      setPreviewPos(null);
      pushFloatingMessage('Tap any fruit to pop!', 50, 16, 'gold');
    } else {
      setShowRewards(true);
    }
  };

  const handleShuffleTray = () => {
    if (isBusyClearing || screen !== 'PLAYING') return;
    if (progress.shuffleCharges > 0) {
      updateProgress((prev) => ({
        ...prev,
        shuffleCharges: Math.max(0, prev.shuffleCharges - 1),
      }));
    } else if (progress.coins >= POWERUP_COSTS.shuffle) {
      playCoinSound();
      updateProgress((prev) => ({
        ...prev,
        coins: prev.coins - POWERUP_COSTS.shuffle,
      }));
    } else {
      setShowRewards(true);
      return;
    }
    playShuffleSound();
    const freshTray = generateSmartTray(board, score, true);
    setTray(freshTray);
    setSelectedPieceIndex(null);
    setPreviewPos(null);
    setHint(null);
    setHammerMode(false);
    pushFloatingMessage('Fresh Basket!', 50, 50, 'combo');
  };

  const grantHintRefill = useCallback(() => {
    playHintSound();
    setHintsLeft((prev) => prev + 3);
    pushFloatingMessage('+3 Hints!', 50, 44, 'gold', 'Enjoy your cozy helpers');
  }, [pushFloatingMessage]);

  const grantSecondChance = useCallback(() => {
    const nextBoard = cloneBoard(board);
    const clearedSet = new Set<string>();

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
    setHammerMode(false);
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
    setHammerMode(false);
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

  const handleBuyBuddy = (id: BuddyId) => {
    const def = BUDDIES.find((b) => b.id === id);
    if (!def || progress.unlockedBuddies.includes(id)) return;
    if (progress.coins < def.cost) return;
    playGiftSound();
    updateProgress((prev) => ({
      ...prev,
      coins: prev.coins - def.cost,
      unlockedBuddies: [...prev.unlockedBuddies, id],
      activeBuddy: id,
    }));
  };

  const handleSelectBuddy = (id: BuddyId) => {
    if (!progress.unlockedBuddies.includes(id)) return;
    playPickupSound();
    updateProgress((prev) => ({
      ...prev,
      activeBuddy: id,
    }));
  };

  const handleBuyPowerup = (kind: 'hammer' | 'shuffle') => {
    const cost = POWERUP_COSTS[kind];
    if (progress.coins < cost) return;
    playCoinSound();
    updateProgress((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      hammerCharges: kind === 'hammer' ? prev.hammerCharges + 1 : prev.hammerCharges,
      shuffleCharges: kind === 'shuffle' ? prev.shuffleCharges + 1 : prev.shuffleCharges,
    }));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedPieceIndex(null);
        setPreviewPos(null);
        setDragState(null);
        setHammerMode(false);
        setShowLevelMap(false);
        setShowRewards(false);
        setShowPrivacy(false);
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
          dailyReady={dailyReady}
          onStart={(selectedMode, lvl) => startGame(selectedMode, lvl)}
          onToggleSound={toggleSound}
          onOpenPrivacy={() => setShowPrivacy(true)}
          onOpenLevelMap={() => setShowLevelMap(true)}
          onOpenRewards={() => setShowRewards(true)}
          onClaimDaily={handleClaimDaily}
        />
        {showLevelMap && (
          <LevelMapModal
            progress={progress}
            currentLevel={currentLevel}
            onSelectLevel={(lvl) => startGame('levels', lvl)}
            onClose={() => setShowLevelMap(false)}
          />
        )}
        {showRewards && (
          <RewardsModal
            progress={progress}
            onSelectBuddy={handleSelectBuddy}
            onBuyBuddy={handleBuyBuddy}
            onBuyPowerup={handleBuyPowerup}
            onClose={() => setShowRewards(false)}
          />
        )}
        {showPrivacy && (
          <PrivacyPolicyModal onClose={() => setShowPrivacy(false)} />
        )}
      </>
    );
  }

  const goalInfo = levelConfig
    ? getGoalProgressText(
        levelConfig,
        score,
        linesCleared,
        goldCollected,
        fruitCollected,
        maxComboInRound,
      )
    : null;

  const hintPiece = hint ? (tray[hint.pieceIndex] ?? null) : null;

  return (
    <div
      className={`relative h-dvh w-full wood-surface flex flex-col items-center overflow-hidden ${
        bannerActive ? 'pb-[60px]' : ''
      }`}
    >
      {/* Achievement unlocked toast */}
      {newBadgeTitle && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-2xl bg-[#fff3c4] border border-[#e3b845] shadow-lg text-[#5c3d00] font-bold text-sm flex items-center gap-2 animate-pop-in whitespace-nowrap">
          <Trophy className="w-4 h-4 text-[#c48300]" />
          <span>Trophy: {newBadgeTitle}</span>
        </div>
      )}

      {/* Clean single-row top bar */}
      <header className="w-full max-w-[680px] px-2.5 sm:px-5 pt-2 sm:pt-3 pb-1 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              clearScheduledTimers();
              setScreen('TITLE_MENU');
            }}
            className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-[#fbf8f1]/95 hover:bg-[#fbf8f1] text-[#241b14] shadow-sm flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
            aria-label="Back to main menu"
          >
            <Home className="w-5 h-5 text-[#1f5c3f]" />
          </button>
          <button
            type="button"
            onClick={() => setShowRewards(true)}
            aria-label="Open buddies and shop"
            className="min-h-[44px] px-2 rounded-xl bg-[#fbf8f1]/95 hover:bg-[#fbf8f1] shadow-sm flex items-center gap-1 transition-transform active:scale-95 cursor-pointer"
          >
            <BuddyIcon id={progress.activeBuddy} className="w-8 h-8" />
          </button>
        </div>

        {/* Unboxed numeric score, best, coins & streak */}
        <div className="px-3 sm:px-4 py-1 rounded-2xl bg-[#fbf8f1]/95 shadow-sm flex items-center gap-2.5 sm:gap-3.5 tabular-nums">
          <div className="flex flex-col items-center leading-none">
            <span className="text-[10px] font-medium text-[#6b5948]">Score</span>
            <span className="text-lg sm:text-xl font-bold text-[#1f5c3f]">
              {score}
            </span>
          </div>
          <div className="w-px h-6 bg-[#dfd4bf]" aria-hidden="true" />
          <div className="flex flex-col items-center leading-none">
            <span className="text-[10px] font-medium text-[#6b5948]">Best</span>
            <span className="text-lg sm:text-xl font-bold text-[#241b14]">
              {progress.bestScore}
            </span>
          </div>
          <div className="w-px h-6 bg-[#dfd4bf]" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setShowRewards(true)}
            className="flex flex-col items-center leading-none cursor-pointer"
            aria-label="Coins balance — open shop"
          >
            <span className="text-[10px] font-medium text-[#8f5e00]">Coins</span>
            <span className="text-lg sm:text-xl font-bold text-[#c48300] flex items-center gap-0.5">
              <Coins className="w-3.5 h-3.5 text-[#e5a31d]" />
              {progress.coins}
            </span>
          </button>
          {combo >= 2 && (
            <>
              <div className="w-px h-6 bg-[#dfd4bf]" aria-hidden="true" />
              <div className="flex flex-col items-center leading-none">
                <span className="text-[10px] font-medium text-[#9e6900]">
                  Streak
                </span>
                <span className="text-lg sm:text-xl font-bold text-[#b87b00]">
                  ×{combo}
                </span>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleRestartClick}
            aria-label={confirmRestart ? 'Confirm restart' : 'Restart round'}
            className={`min-h-[44px] min-w-[44px] px-2.5 rounded-xl shadow-sm flex items-center justify-center transition-transform active:scale-95 cursor-pointer ${
              confirmRestart
                ? 'bg-[#c93b3b] text-white'
                : 'bg-[#fbf8f1]/95 hover:bg-[#fbf8f1] text-[#241b14]'
            }`}
          >
            <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button
            type="button"
            onClick={toggleSound}
            aria-label={progress.soundEnabled ? 'Mute sound' : 'Turn sound on'}
            className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-[#fbf8f1]/95 hover:bg-[#fbf8f1] text-[#241b14] shadow-sm flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
          >
            {progress.soundEnabled ? (
              <Volume2 className="w-5 h-5 text-[#1f5c3f]" />
            ) : (
              <VolumeX className="w-5 h-5 text-[#7a6857]" />
            )}
          </button>
        </div>
      </header>

      {/* Main play column: centered cleanly inside 100dvh */}
      <main className="flex-1 w-full max-w-[540px] px-3 sm:px-4 pb-2.5 flex flex-col items-center justify-center gap-2 sm:gap-2.5 min-h-0">
        {/* Clickable level goal strip (opens 1,000,000-level map!) */}
        {levelConfig && goalInfo && (
          <button
            type="button"
            onClick={() => setShowLevelMap(true)}
            className="w-full max-w-[min(92vw,calc(100dvh-292px),460px)] px-3.5 py-2 rounded-2xl bg-[#fbf8f1]/95 hover:bg-[#fbf8f1] shadow-sm flex flex-col gap-1 shrink-0 text-left transition-colors cursor-pointer"
            aria-label="Open 1,000,000 levels map"
          >
            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="font-semibold text-[#241b14] truncate flex items-center gap-1.5">
                {levelConfig.isMilestone && (
                  <Crown
                    className={`w-3.5 h-3.5 shrink-0 ${
                      levelConfig.milestoneTier === 'grand'
                        ? 'text-[#b54708]'
                        : 'text-[#d99710]'
                    }`}
                  />
                )}
                <span>
                  Lv {levelConfig.level.toLocaleString()} · {levelConfig.titlePl}
                </span>
                <Map className="w-3.5 h-3.5 text-[#7a6857] shrink-0" />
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
          </button>
        )}

        {/* Proud 8×8 wooden game board */}
        <div
          className={`w-full shrink-0 ${
            levelConfig
              ? 'max-w-[min(92vw,calc(100dvh-292px),460px)]'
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
            hammerMode={hammerMode}
            targetFruit={levelConfig?.targetFruit}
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
              ? 'max-w-[min(92vw,calc(100dvh-292px),460px)]'
              : 'max-w-[min(92vw,calc(100dvh-235px),490px)]'
          } rounded-[20px] bg-[#fbf8f1]/95 shadow-[0_14px_30px_-14px_rgba(34,20,10,0.45)] border border-[#dfd2b8] p-2 grid grid-cols-3 gap-2 shrink-0`}
        >
          {tray.map((piece, idx) => {
            const isSelected = selectedPieceIndex === idx && !dragState?.moved;
            const isBeingDragged = dragState?.pieceIndex === idx && dragState.moved;
            const fits = pieceCanFit[idx];

            const trayCellSize = piece
              ? Math.max(
                  14,
                  Math.min(
                    24,
                    Math.floor(76 / Math.max(piece.rows, piece.cols)),
                  ),
                )
              : 20;

            return (
              <div
                key={piece ? piece.id : `empty_${idx}`}
                className="relative h-[82px] sm:h-[92px] flex items-center justify-center rounded-[14px]"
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

        {/* Big, joyful 4-button helper toolbar */}
        <nav
          aria-label="Helpers and power-ups"
          className={`w-full ${
            levelConfig
              ? 'max-w-[min(92vw,calc(100dvh-292px),460px)]'
              : 'max-w-[min(92vw,calc(100dvh-235px),490px)]'
          } grid grid-cols-4 gap-1.5 sm:gap-2 shrink-0`}
        >
          <button
            type="button"
            onClick={handleUndo}
            disabled={!undoSnapshot || isBusyClearing}
            className="min-h-[46px] px-1.5 rounded-xl bg-[#fbf8f1]/95 hover:bg-[#fbf8f1] disabled:opacity-45 disabled:cursor-not-allowed text-[#241b14] text-xs sm:text-sm font-semibold shadow-sm flex items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Undo2 className="w-4 h-4 text-[#5c4b3b] shrink-0" />
            <span>Undo</span>
          </button>

          <button
            type="button"
            onClick={handleHint}
            disabled={isBusyClearing || isLoadingAd}
            className={`min-h-[46px] px-1.5 rounded-xl shadow-sm flex items-center justify-center gap-1 text-xs sm:text-sm font-semibold transition-all active:scale-95 cursor-pointer whitespace-nowrap disabled:opacity-55 ${
              hintsLeft > 0
                ? 'bg-[#fff2c2] hover:bg-[#ffe899] text-[#6b4600]'
                : 'bg-[#e6f3ec] hover:bg-[#d5ebde] text-[#1f5c3f]'
            }`}
          >
            {hintsLeft > 0 ? (
              <>
                <Lightbulb className="w-4 h-4 shrink-0" />
                <span className="tabular-nums">Hint {hintsLeft}</span>
              </>
            ) : (
              <>
                <PlayCircle className="w-4 h-4 shrink-0" />
                <span>+3</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleHammer}
            disabled={isBusyClearing}
            className={`min-h-[46px] px-1.5 rounded-xl shadow-sm flex items-center justify-center gap-1 text-xs sm:text-sm font-semibold transition-all active:scale-95 cursor-pointer whitespace-nowrap ${
              hammerMode
                ? 'bg-[#c93b3b] text-white ring-2 ring-[#ffe066]'
                : 'bg-[#fbf8f1]/95 hover:bg-[#fbf8f1] text-[#241b14]'
            }`}
          >
            <Hammer
              className={`w-4 h-4 shrink-0 ${
                hammerMode ? 'text-white' : 'text-[#c2413a]'
              }`}
            />
            <span className="tabular-nums">
              {hammerMode
                ? 'Cancel'
                : progress.hammerCharges > 0
                  ? `Pop ${progress.hammerCharges}`
                  : `${POWERUP_COSTS.hammer}c`}
            </span>
          </button>

          <button
            type="button"
            onClick={handleShuffleTray}
            disabled={isBusyClearing}
            className="min-h-[46px] px-1.5 rounded-xl bg-[#fbf8f1]/95 hover:bg-[#fbf8f1] text-[#241b14] text-xs sm:text-sm font-semibold shadow-sm flex items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4 text-[#1f5c3f] shrink-0" />
            <span className="tabular-nums">
              {progress.shuffleCharges > 0
                ? `New ${progress.shuffleCharges}`
                : `${POWERUP_COSTS.shuffle}c`}
            </span>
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
            <div className="flex items-center justify-center gap-2 mb-3">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`w-10 h-10 transition-transform ${
                    n <= earnedStars
                      ? 'text-[#d99710] fill-[#f5b82e] scale-110'
                      : 'text-[#d8ccb2]'
                  }`}
                />
              ))}
            </div>
            <h2 className="font-display text-3xl font-bold text-[#241b14]">
              Level {levelConfig.level.toLocaleString()} Complete!
            </h2>
            <p className="mt-1.5 text-sm text-[#6b5948]">
              {levelConfig.worldName} · {levelConfig.titlePl}
              {levelConfig.milestoneTier === 'grand'
                ? ' · Grand Milestone!'
                : levelConfig.milestoneTier === 'chapter'
                  ? ' · Chapter Milestone!'
                  : ''}
            </p>
            <div className="mt-4 py-3 border-y border-[#e1d6c1] flex items-center justify-center gap-6 tabular-nums">
              <div>
                <div className="text-xs text-[#6b5948]">Score</div>
                <div className="text-2xl font-bold text-[#1f5c3f]">
                  {score.toLocaleString()}
                </div>
              </div>
              <div className="w-px h-8 bg-[#dfd4bf]" aria-hidden="true" />
              <div>
                <div className="text-xs text-[#6b5948]">Reward</div>
                <div className="text-2xl font-bold text-[#c48300] flex items-center gap-1">
                  <Coins className="w-5 h-5 text-[#e5a31d]" />+{earnedCoinsOnWin}
                </div>
              </div>
            </div>
            <div className="mt-5 flex flex-col gap-2.5">
              {currentLevel < MAX_LEVEL && (
                <button
                  type="button"
                  onClick={async () => {
                    await maybeShowInterstitial();
                    startGame('levels', currentLevel + 1);
                  }}
                  className="min-h-[56px] w-full rounded-2xl bg-[#1f5c3f] hover:bg-[#174931] text-white text-lg font-bold shadow-md flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95"
                >
                  <span>Next Level ({(currentLevel + 1).toLocaleString()})</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowLevelMap(true)}
                className="min-h-[48px] w-full rounded-xl bg-[#e9dfcc] hover:bg-[#dfd3bc] text-[#241b14] text-base font-semibold cursor-pointer transition-colors"
              >
                Level Map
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
                className="min-h-[48px] w-full rounded-xl bg-transparent hover:bg-[#ede4d2] text-[#5c4b3b] text-base font-semibold cursor-pointer transition-colors"
              >
                Back to Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {showLevelMap && (
        <LevelMapModal
          progress={progress}
          currentLevel={currentLevel}
          onSelectLevel={(lvl) => startGame('levels', lvl)}
          onClose={() => setShowLevelMap(false)}
        />
      )}

      {showRewards && (
        <RewardsModal
          progress={progress}
          onSelectBuddy={handleSelectBuddy}
          onBuyBuddy={handleBuyBuddy}
          onBuyPowerup={handleBuyPowerup}
          onClose={() => setShowRewards(false)}
        />
      )}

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
