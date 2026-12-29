import { FRUIT_STYLES, Piece } from '../game/types';
import { FruitGlyph } from './FruitGlyph';

interface PiecePreviewProps {
  piece: Piece;
  cellSize: number;
  gap?: number;
  dimmed?: boolean;
  goldenCellIndex?: number;
}

export function PiecePreview({
  piece,
  cellSize,
  gap = 3,
  dimmed = false,
  goldenCellIndex = 0,
}: PiecePreviewProps) {
  const width = piece.cols * cellSize + (piece.cols - 1) * gap;
  const height = piece.rows * cellSize + (piece.rows - 1) * gap;
  const radius = Math.max(5, Math.round(cellSize * 0.24));

  return (
    <div
      className="relative pointer-events-none select-none transition-opacity duration-150"
      style={{
        width,
        height,
        opacity: dimmed ? 0.38 : 1,
      }}
    >
      {piece.cells.map((cell, idx) => {
        const isGolden = Boolean(piece.hasGolden && idx === goldenCellIndex);
        const style = isGolden ? FRUIT_STYLES.gold : FRUIT_STYLES[piece.kind];
        return (
          <div
            key={`${cell.r}_${cell.c}`}
            className={`absolute flex items-center justify-center ${
              isGolden ? 'tile-gold-shimmer' : 'tile-bevel'
            }`}
            style={{
              left: cell.c * (cellSize + gap),
              top: cell.r * (cellSize + gap),
              width: cellSize,
              height: cellSize,
              borderRadius: radius,
              backgroundColor: style.bg,
              borderBottom: `2px solid ${style.edge}`,
            }}
          >
            <FruitGlyph
              kind={style.kind}
              color={style.glyph}
              className="w-[56%] h-[56%]"
            />
          </div>
        );
      })}
    </div>
  );
}
