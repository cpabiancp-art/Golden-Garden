import { useEffect, useMemo, useRef } from 'react';
import {
  BOARD_SIZE,
  BoardGrid,
  CellCoord,
  FloatingMessage,
  FRUIT_STYLES,
  FruitKind,
  HintMove,
  Piece,
} from '../game/types';
import { canPlacePiece, getLinesCompletedIfPlaced } from '../game/pieces';
import { FruitGlyph } from './FruitGlyph';

export interface ParticleBurst {
  id: number;
  cells: { r: number; c: number; color: string; isGolden?: boolean }[];
}

interface GameBoardProps {
  board: BoardGrid;
  boardRef: React.RefObject<HTMLDivElement | null>;
  activePiece: Piece | null;
  activePieceIndex: number | null;
  previewPos: CellCoord | null;
  clearingKeys: Set<string>;
  hint: HintMove | null;
  hintPiece: Piece | null;
  floatingMessages: FloatingMessage[];
  particleBurst: ParticleBurst | null;
  nudging: boolean;
  hammerMode?: boolean;
  targetFruit?: FruitKind;
  onCellClick: (r: number, c: number) => void;
  onCellHover: (r: number, c: number) => void;
  onBoardLeave: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  isStar: boolean;
}

export function GameBoard({
  board,
  boardRef,
  activePiece,
  activePieceIndex,
  previewPos,
  clearingKeys,
  hint,
  hintPiece,
  floatingMessages,
  particleBurst,
  nudging,
  hammerMode = false,
  targetFruit,
  onCellClick,
  onCellHover,
  onBoardLeave,
}: GameBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);

  // Compute preview cells and which rows/cols would glow & clear
  const preview = useMemo(() => {
    const valid =
      activePiece !== null &&
      previewPos !== null &&
      canPlacePiece(board, activePiece, previewPos.r, previewPos.c);

    const previewKeys = new Set<string>();
    const goldenPreviewKey = new Set<string>();
    const clearRows = new Set<number>();
    const clearCols = new Set<number>();

    if (valid && activePiece && previewPos) {
      activePiece.cells.forEach((cell, idx) => {
        const key = `${previewPos.r + cell.r},${previewPos.c + cell.c}`;
        previewKeys.add(key);
        if (activePiece.hasGolden && idx === 0) {
          goldenPreviewKey.add(key);
        }
      });
      const completed = getLinesCompletedIfPlaced(
        board,
        activePiece,
        previewPos.r,
        previewPos.c,
      );
      completed.rows.forEach((r) => clearRows.add(r));
      completed.cols.forEach((c) => clearCols.add(c));
    }

    return {
      valid,
      previewKeys,
      goldenPreviewKey,
      clearRows,
      clearCols,
    };
  }, [activePiece, board, previewPos]);

  // Compute hint keys
  const hintKeys = useMemo(() => {
    const keys = new Set<string>();
    if (!hint || !hintPiece) return keys;
    // Show hint even before selection, or when matching piece is selected
    if (activePieceIndex !== null && activePieceIndex !== hint.pieceIndex) {
      return keys;
    }
    hintPiece.cells.forEach((cell) => {
      keys.add(`${hint.r + cell.r},${hint.c + cell.c}`);
    });
    return keys;
  }, [activePieceIndex, hint, hintPiece]);

  // Lightweight 60fps canvas particle bursts on clears
  useEffect(() => {
    if (!particleBurst || !canvasRef.current) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellW = rect.width / BOARD_SIZE;
    const cellH = rect.height / BOARD_SIZE;

    for (const item of particleBurst.cells) {
      const cx = (item.c + 0.5) * cellW;
      const cy = (item.r + 0.5) * cellH;
      const count = item.isGolden ? 8 : 4;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
        const speed = (item.isGolden ? 90 : 65) + Math.random() * 110;
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 45,
          size: (item.isGolden ? 5 : 4) + Math.random() * 4,
          color: item.color,
          alpha: 1,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.25,
          isStar: Boolean(item.isGolden),
        });
      }
    }

    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      const alive: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += dt;
        if (p.life >= p.maxLife) continue;
        p.vy += 320 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha = 1 - p.life / p.maxLife;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        if (p.isStar) {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.life * 6);
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        alive.push(p);
      }

      particlesRef.current = alive;
      if (alive.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, rect.width, rect.height);
        rafRef.current = null;
      }
    };

    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(tick);
    }

    return () => {
      if (rafRef.current !== null && particlesRef.current.length === 0) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [particleBurst]);

  return (
    <div
      className={`wood-board relative rounded-[24px] p-2.5 sm:p-3.5 ${
        nudging ? 'animate-board-nudge' : ''
      }`}
    >
      {/* Inner creamy recessed tray */}
      <div
        ref={boardRef}
        onMouseLeave={onBoardLeave}
        className="relative grid grid-cols-8 grid-rows-8 gap-1 sm:gap-1.5 p-1.5 sm:p-2 rounded-[16px] bg-[#efe8d8] shadow-[inset_0_3px_10px_rgba(62,37,20,0.28)] aspect-square w-full"
        role="grid"
        aria-label="8 by 8 game board"
      >
        {board.map((row, r) =>
          row.map((cell, c) => {
            const key = `${r},${c}`;
            const isClearing = clearingKeys.has(key);
            const isPreview = preview.previewKeys.has(key);
            const isGoldenPreview = preview.goldenPreviewKey.has(key);
            const isWillClear =
              preview.clearRows.has(r) || preview.clearCols.has(c);
            const isHint = hintKeys.has(key);

            const fruitStyle = cell
              ? cell.isGolden
                ? FRUIT_STYLES.gold
                : FRUIT_STYLES[cell.kind]
              : null;

            const previewStyle =
              isPreview && activePiece
                ? isGoldenPreview
                  ? FRUIT_STYLES.gold
                  : FRUIT_STYLES[activePiece.kind]
                : null;

            return (
              <button
                key={key}
                type="button"
                role="gridcell"
                aria-label={
                  cell
                    ? `Row ${r + 1}, Column ${c + 1}: ${fruitStyle?.namePl}`
                    : `Empty cell ${r + 1}, ${c + 1}`
                }
                onClick={() => onCellClick(r, c)}
                onMouseEnter={() => onCellHover(r, c)}
                className="relative rounded-[9px] sm:rounded-[11px] focus-visible:outline-2 focus-visible:outline-[#1f5c3f] transition-transform duration-100 cursor-pointer flex items-center justify-center overflow-hidden"
                style={{
                  backgroundColor: isWillClear
                    ? '#fff0b8'
                    : (r + c) % 2 === 0
                      ? '#e5dbc5'
                      : '#dfd3ba',
                  boxShadow: isWillClear
                    ? 'inset 0 0 0 2px #e5a31d'
                    : 'inset 0 1px 2px rgba(72, 48, 24, 0.14)',
                }}
              >
                {/* Placed wooden tile */}
                {cell && fruitStyle && (
                  <div
                    className={`absolute inset-0 rounded-[9px] sm:rounded-[11px] flex items-center justify-center ${
                      cell.isGolden ? 'tile-gold-shimmer' : 'tile-bevel'
                    } ${
                      isClearing
                        ? 'animate-line-clear'
                        : hammerMode
                          ? 'ring-[3px] ring-[#ffe066] brightness-110 animate-gentle-pulse'
                          : isWillClear
                            ? 'ring-2 ring-[#ffe380] brightness-110'
                            : 'animate-pop-in'
                    }`}
                    style={{
                      backgroundColor: fruitStyle.bg,
                      borderBottom: `2px solid ${fruitStyle.edge}`,
                    }}
                  >
                    <FruitGlyph
                      kind={fruitStyle.kind}
                      color={fruitStyle.glyph}
                      className="w-[56%] h-[56%]"
                    />
                    {!hammerMode && targetFruit && cell.kind === targetFruit && (
                      <span
                        className="absolute top-1 right-1 w-2 h-2 rounded-full bg-white shadow-sm"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                )}

                {/* Live placement ghost preview */}
                {!cell && isPreview && previewStyle && (
                  <div
                    className="absolute inset-0 rounded-[9px] sm:rounded-[11px] flex items-center justify-center pointer-events-none transition-opacity duration-75"
                    style={{
                      backgroundColor: previewStyle.bg,
                      opacity: isWillClear ? 0.86 : 0.62,
                      boxShadow: isWillClear
                        ? 'inset 0 0 0 2px #fff5cc'
                        : 'none',
                    }}
                  >
                    <FruitGlyph
                      kind={previewStyle.kind}
                      color={previewStyle.glyph}
                      className="w-[54%] h-[54%]"
                    />
                  </div>
                )}

                {/* Gentle golden hint indicator */}
                {!cell && isHint && !isPreview && (
                  <div
                    className="absolute inset-0.5 rounded-[8px] sm:rounded-[10px] border-[3px] border-dashed border-[#c98706] bg-[#f5c84c]/35 pointer-events-none animate-gentle-pulse"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          }),
        )}

        {/* Silky canvas layer for fruit sparkle bursts */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none rounded-[16px]"
          aria-hidden="true"
        />

        {/* Floating celebratory Polish feedback messages */}
        {floatingMessages.map((msg) => (
          <div
            key={msg.id}
            className="pointer-events-none absolute z-20 animate-float-up text-center whitespace-nowrap"
            style={{
              left: `${msg.xPercent}%`,
              top: `${msg.yPercent}%`,
            }}
          >
            <div
              className={`font-display text-2xl sm:text-3xl font-bold drop-shadow-[0_2px_4px_rgba(36,22,10,0.6)] ${
                msg.tone === 'gold'
                  ? 'text-[#ffe066]'
                  : msg.tone === 'combo'
                    ? 'text-[#fff7d6]'
                    : 'text-white'
              }`}
            >
              {msg.text}
            </div>
            {msg.subtext && (
              <div className="text-sm sm:text-base font-bold text-[#fff8e6] drop-shadow-[0_1px_3px_rgba(36,22,10,0.75)]">
                {msg.subtext}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
