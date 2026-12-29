import {
  BOARD_SIZE,
  BoardGrid,
  CellCoord,
  FruitKind,
  HintMove,
  LevelConfig,
  NORMAL_FRUITS,
  Piece,
} from './types';

interface ShapeDef {
  id: string;
  matrix: number[][];
  minTier: number; // 0 = always available, 1 = slightly later, 2 = bigger challenge
  weight: number;
}

const SHAPE_LIBRARY: ShapeDef[] = [
  // Single dot — super helpful & joyful
  { id: 'dot', matrix: [[1]], minTier: 0, weight: 9 },

  // Dominoes
  { id: 'h2', matrix: [[1, 1]], minTier: 0, weight: 10 },
  { id: 'v2', matrix: [[1], [1]], minTier: 0, weight: 10 },

  // Triominoes
  { id: 'h3', matrix: [[1, 1, 1]], minTier: 0, weight: 11 },
  { id: 'v3', matrix: [[1], [1], [1]], minTier: 0, weight: 11 },
  {
    id: 'l3_a',
    matrix: [
      [1, 0],
      [1, 1],
    ],
    minTier: 0,
    weight: 10,
  },
  {
    id: 'l3_b',
    matrix: [
      [0, 1],
      [1, 1],
    ],
    minTier: 0,
    weight: 10,
  },
  {
    id: 'l3_c',
    matrix: [
      [1, 1],
      [1, 0],
    ],
    minTier: 0,
    weight: 10,
  },
  {
    id: 'l3_d',
    matrix: [
      [1, 1],
      [0, 1],
    ],
    minTier: 0,
    weight: 10,
  },

  // Tetrominoes
  {
    id: 'sq2',
    matrix: [
      [1, 1],
      [1, 1],
    ],
    minTier: 0,
    weight: 14,
  },
  { id: 'h4', matrix: [[1, 1, 1, 1]], minTier: 0, weight: 7 },
  { id: 'v4', matrix: [[1], [1], [1], [1]], minTier: 0, weight: 7 },
  {
    id: 't_up',
    matrix: [
      [0, 1, 0],
      [1, 1, 1],
    ],
    minTier: 0,
    weight: 7,
  },
  {
    id: 't_down',
    matrix: [
      [1, 1, 1],
      [0, 1, 0],
    ],
    minTier: 0,
    weight: 7,
  },
  {
    id: 'l4_a',
    matrix: [
      [1, 0],
      [1, 0],
      [1, 1],
    ],
    minTier: 1,
    weight: 6,
  },
  {
    id: 'l4_b',
    matrix: [
      [0, 1],
      [0, 1],
      [1, 1],
    ],
    minTier: 1,
    weight: 6,
  },
  {
    id: 'l4_c',
    matrix: [
      [1, 1, 1],
      [1, 0, 0],
    ],
    minTier: 1,
    weight: 6,
  },
  {
    id: 'l4_d',
    matrix: [
      [1, 1, 1],
      [0, 0, 1],
    ],
    minTier: 1,
    weight: 6,
  },
  {
    id: 's4',
    matrix: [
      [0, 1, 1],
      [1, 1, 0],
    ],
    minTier: 1,
    weight: 4,
  },
  {
    id: 'z4',
    matrix: [
      [1, 1, 0],
      [0, 1, 1],
    ],
    minTier: 1,
    weight: 4,
  },

  // Satisfying bigger wooden blocks (introduced gently)
  { id: 'h5', matrix: [[1, 1, 1, 1, 1]], minTier: 2, weight: 3 },
  { id: 'v5', matrix: [[1], [1], [1], [1], [1]], minTier: 2, weight: 3 },
  {
    id: 'sq3',
    matrix: [
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ],
    minTier: 2,
    weight: 3,
  },
  {
    id: 'big_l_a',
    matrix: [
      [1, 0, 0],
      [1, 0, 0],
      [1, 1, 1],
    ],
    minTier: 2,
    weight: 3,
  },
  {
    id: 'big_l_b',
    matrix: [
      [0, 0, 1],
      [0, 0, 1],
      [1, 1, 1],
    ],
    minTier: 2,
    weight: 3,
  },
];

let pieceCounter = 1;

function matrixToCells(matrix: number[][]): {
  cells: CellCoord[];
  rows: number;
  cols: number;
} {
  const cells: CellCoord[] = [];
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (matrix[r][c] === 1) {
        cells.push({ r, c });
      }
    }
  }
  return {
    cells,
    rows: matrix.length,
    cols: matrix[0].length,
  };
}

function buildPiece(shape: ShapeDef, kind: FruitKind, hasGolden = false): Piece {
  const { cells, rows, cols } = matrixToCells(shape.matrix);
  return {
    id: `p_${pieceCounter++}_${shape.id}`,
    shapeId: shape.id,
    cells,
    rows,
    cols,
    kind,
    hasGolden,
  };
}

export function createEmptyBoard(): BoardGrid {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => null),
  );
}

export function cloneBoard(board: BoardGrid): BoardGrid {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

export function canPlacePiece(
  board: BoardGrid,
  piece: Piece,
  startR: number,
  startC: number,
): boolean {
  for (const cell of piece.cells) {
    const r = startR + cell.r;
    const c = startC + cell.c;
    if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) return false;
    if (board[r][c] !== null) return false;
  }
  return true;
}

export function getLinesCompletedIfPlaced(
  board: BoardGrid,
  piece: Piece,
  startR: number,
  startC: number,
): { rows: number[]; cols: number[] } {
  if (!canPlacePiece(board, piece, startR, startC)) {
    return { rows: [], cols: [] };
  }

  const occupied = new Set<string>();
  for (const cell of piece.cells) {
    occupied.add(`${startR + cell.r},${startC + cell.c}`);
  }

  const rows: number[] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    let full = true;
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === null && !occupied.has(`${r},${c}`)) {
        full = false;
        break;
      }
    }
    if (full) rows.push(r);
  }

  const cols: number[] = [];
  for (let c = 0; c < BOARD_SIZE; c++) {
    let full = true;
    for (let r = 0; r < BOARD_SIZE; r++) {
      if (board[r][c] === null && !occupied.has(`${r},${c}`)) {
        full = false;
        break;
      }
    }
    if (full) cols.push(c);
  }

  return { rows, cols };
}

export function canPieceFitAnywhere(board: BoardGrid, piece: Piece): boolean {
  for (let r = 0; r <= BOARD_SIZE - piece.rows; r++) {
    for (let c = 0; c <= BOARD_SIZE - piece.cols; c++) {
      if (canPlacePiece(board, piece, r, c)) return true;
    }
  }
  return false;
}

export function hasAnyValidMove(
  board: BoardGrid,
  tray: (Piece | null)[],
): boolean {
  return tray.some((piece) => piece !== null && canPieceFitAnywhere(board, piece));
}

function pickWeightedShape(maxTier: number, excludeIds: Set<string>): ShapeDef {
  const pool = SHAPE_LIBRARY.filter(
    (s) => s.minTier <= maxTier && !excludeIds.has(s.id),
  );
  const candidates = pool.length > 0 ? pool : SHAPE_LIBRARY.filter((s) => s.minTier === 0);
  const total = candidates.reduce((acc, s) => acc + s.weight, 0);
  let roll = Math.random() * total;
  for (const s of candidates) {
    roll -= s.weight;
    if (roll <= 0) return s;
  }
  return candidates[0];
}

function shuffleFruits(count: number): FruitKind[] {
  const copy = [...NORMAL_FRUITS];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

/**
 * Generates 3 joyful, well-balanced wooden pieces.
 * Guarantees at least one piece always fits the current board so the game
 * feels welcoming and fair for both children and seniors.
 */
export function generateSmartTray(
  board: BoardGrid,
  score: number,
  forceGolden = false,
): (Piece | null)[] {
  const maxTier = score < 80 ? 0 : score < 240 ? 1 : 2;
  const fruits = shuffleFruits(3);
  const usedShapes = new Set<string>();
  const pieces: Piece[] = [];

  for (let i = 0; i < 3; i++) {
    const shape = pickWeightedShape(maxTier, usedShapes);
    usedShapes.add(shape.id);
    pieces.push(buildPiece(shape, fruits[i], false));
  }

  // Ensure at least one piece fits comfortably right now
  if (!pieces.some((p) => canPieceFitAnywhere(board, p))) {
    const fittingShapes = SHAPE_LIBRARY.filter((shape) => {
      const test = buildPiece(shape, fruits[0]);
      return canPieceFitAnywhere(board, test);
    });
    if (fittingShapes.length > 0) {
      // Pick the smallest / easiest fitting shape
      const sorted = fittingShapes.sort(
        (a, b) =>
          matrixToCells(a.matrix).cells.length -
          matrixToCells(b.matrix).cells.length,
      );
      const chosen = sorted[Math.min(sorted.length - 1, Math.floor(Math.random() * Math.min(3, sorted.length)))];
      pieces[0] = buildPiece(chosen, fruits[0], false);
    }
  }

  // Add a delightful golden apple bonus piece occasionally
  if (forceGolden || Math.random() < 0.28) {
    const goldenIdx = Math.floor(Math.random() * pieces.length);
    pieces[goldenIdx] = {
      ...pieces[goldenIdx],
      hasGolden: true,
    };
  }

  return pieces;
}

/**
 * Finds the best helpful move on the board (prioritizes completing lines,
 * golden apples, and snug placement next to neighbors).
 */
export function findBestHint(
  board: BoardGrid,
  tray: (Piece | null)[],
): HintMove | null {
  let best: HintMove | null = null;

  for (let i = 0; i < tray.length; i++) {
    const piece = tray[i];
    if (!piece) continue;

    for (let r = 0; r <= BOARD_SIZE - piece.rows; r++) {
      for (let c = 0; c <= BOARD_SIZE - piece.cols; c++) {
        if (!canPlacePiece(board, piece, r, c)) continue;

        const { rows, cols } = getLinesCompletedIfPlaced(board, piece, r, c);
        const linesCount = rows.length + cols.length;

        // Count golden apples inside cleared lines
        let goldenHits = 0;
        const clearedKeys = new Set<string>();
        rows.forEach((rr) => {
          for (let cc = 0; cc < BOARD_SIZE; cc++) clearedKeys.add(`${rr},${cc}`);
        });
        cols.forEach((cc) => {
          for (let rr = 0; rr < BOARD_SIZE; rr++) clearedKeys.add(`${rr},${cc}`);
        });
        clearedKeys.forEach((key) => {
          const [rr, cc] = key.split(',').map(Number);
          if (board[rr][cc]?.isGolden) goldenHits += 1;
        });

        // Count snug edge/neighbor contacts
        let contacts = 0;
        const pieceSet = new Set(piece.cells.map((cell) => `${r + cell.r},${c + cell.c}`));
        for (const cell of piece.cells) {
          const cr = r + cell.r;
          const cc = c + cell.c;
          const neighbors = [
            [cr - 1, cc],
            [cr + 1, cc],
            [cr, cc - 1],
            [cr, cc + 1],
          ];
          for (const [nr, nc] of neighbors) {
            if (nr < 0 || nr >= BOARD_SIZE || nc < 0 || nc >= BOARD_SIZE) {
              contacts += 0.6;
            } else if (!pieceSet.has(`${nr},${nc}`) && board[nr][nc] !== null) {
              contacts += 1.4;
            }
          }
        }

        // Encourage filling almost-complete rows/cols
        let nearCompleteBonus = 0;
        for (const cell of piece.cells) {
          const cr = r + cell.r;
          const cc = c + cell.c;
          let rowFilled = 0;
          let colFilled = 0;
          for (let k = 0; k < BOARD_SIZE; k++) {
            if (board[cr][k] !== null) rowFilled++;
            if (board[k][cc] !== null) colFilled++;
          }
          nearCompleteBonus += (rowFilled + colFilled) * 0.45;
        }

        const evalScore =
          linesCount * 100 +
          goldenHits * 35 +
          contacts +
          nearCompleteBonus +
          piece.cells.length * 0.5;

        if (!best || evalScore > best.score) {
          best = {
            pieceIndex: i,
            r,
            c,
            score: evalScore,
            linesCleared: linesCount,
          };
        }
      }
    }
  }

  return best;
}

export function getLevelConfig(level: number): LevelConfig {
  const presets: LevelConfig[] = [
    {
      level: 1,
      titlePl: 'First Harvest',
      goalType: 'lines',
      target: 3,
      descriptionPl: 'Clear 3 full rows or columns',
      prefillCount: 10,
      goldenOnBoard: 1,
    },
    {
      level: 2,
      titlePl: 'Sunny Basket',
      goalType: 'score',
      target: 140,
      descriptionPl: 'Score 140 points',
      prefillCount: 12,
      goldenOnBoard: 1,
    },
    {
      level: 3,
      titlePl: 'Golden Apples',
      goalType: 'gold',
      target: 2,
      descriptionPl: 'Collect 2 golden apples',
      prefillCount: 14,
      goldenOnBoard: 2,
    },
    {
      level: 4,
      titlePl: 'Tidy Orchard',
      goalType: 'lines',
      target: 5,
      descriptionPl: 'Clear 5 full rows or columns',
      prefillCount: 15,
      goldenOnBoard: 2,
    },
    {
      level: 5,
      titlePl: 'Autumn Fair',
      goalType: 'score',
      target: 280,
      descriptionPl: 'Score 280 points',
      prefillCount: 16,
      goldenOnBoard: 2,
    },
  ];

  if (level <= presets.length) return presets[level - 1];

  const cycle = (level - 1) % 3;
  if (cycle === 0) {
    const target = 4 + Math.min(8, Math.floor(level * 0.7));
    return {
      level,
      titlePl: `Orchard Row ${level}`,
      goalType: 'lines',
      target,
      descriptionPl: `Clear ${target} full rows or columns`,
      prefillCount: Math.min(20, 12 + level),
      goldenOnBoard: 2,
    };
  }
  if (cycle === 1) {
    const target = 180 + level * 45;
    return {
      level,
      titlePl: `Harvest Day ${level}`,
      goalType: 'score',
      target,
      descriptionPl: `Score ${target} points`,
      prefillCount: Math.min(22, 12 + level),
      goldenOnBoard: 2,
    };
  }
  const target = 2 + Math.min(5, Math.floor(level / 3));
  return {
    level,
    titlePl: `Golden Season ${level}`,
    goalType: 'gold',
    target,
    descriptionPl: `Collect ${target} golden apples`,
    prefillCount: Math.min(20, 12 + level),
    goldenOnBoard: Math.min(3, Math.max(2, Math.floor(level / 4))),
  };
}

export function createSeededBoard(prefillCount: number, goldenCount: number): BoardGrid {
  const board = createEmptyBoard();
  if (prefillCount <= 0 && goldenCount <= 0) return board;

  const coords: CellCoord[] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      coords.push({ r, c });
    }
  }

  // Shuffle coordinates
  for (let i = coords.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [coords[i], coords[j]] = [coords[j], coords[i]];
  }

  // Keep rows/cols from accidentally starting already complete
  let placed = 0;
  let goldenPlaced = 0;
  for (const { r, c } of coords) {
    if (placed >= prefillCount && goldenPlaced >= goldenCount) break;
    const rowCount = board[r].filter(Boolean).length;
    const colCount = board.filter((row) => row[c] !== null).length;
    if (rowCount >= 5 || colCount >= 5) continue;

    if (goldenPlaced < goldenCount) {
      board[r][c] = { kind: 'gold', isGolden: true };
      goldenPlaced++;
      placed++;
    } else {
      const kind = NORMAL_FRUITS[Math.floor(Math.random() * NORMAL_FRUITS.length)];
      board[r][c] = { kind, isGolden: false };
      placed++;
    }
  }

  return board;
}
