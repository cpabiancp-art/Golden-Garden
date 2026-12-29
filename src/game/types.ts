export type GameScreen = 'TITLE_MENU' | 'PLAYING' | 'LEVEL_COMPLETE' | 'GAME_OVER';

export type GameMode = 'classic' | 'levels';

export type FruitKind =
  | 'apple'
  | 'lemon'
  | 'leaf'
  | 'berry'
  | 'plum'
  | 'orange'
  | 'gold';

export interface FruitStyle {
  kind: FruitKind;
  namePl: string;
  bg: string;
  edge: string;
  glyph: string;
  particle: string;
}

export const BOARD_SIZE = 8;
export const MAX_LEVEL = 1_000_000;
export const REALM_COUNT = 1000;
export const LEVELS_PER_REALM = 1000;

export const FRUIT_STYLES: Record<FruitKind, FruitStyle> = {
  apple: {
    kind: 'apple',
    namePl: 'Apple',
    bg: '#D13B3B',
    edge: '#9E2323',
    glyph: '#FFF4F2',
    particle: '#F26464',
  },
  lemon: {
    kind: 'lemon',
    namePl: 'Lemon',
    bg: '#DDA116',
    edge: '#A37006',
    glyph: '#FFFDF0',
    particle: '#F7C948',
  },
  leaf: {
    kind: 'leaf',
    namePl: 'Leaf',
    bg: '#2A8754',
    edge: '#1A5E38',
    glyph: '#F1FCF5',
    particle: '#56BA80',
  },
  berry: {
    kind: 'berry',
    namePl: 'Berry',
    bg: '#2B6CB0',
    edge: '#1B497A',
    glyph: '#F0F7FF',
    particle: '#5A9BE0',
  },
  plum: {
    kind: 'plum',
    namePl: 'Plum',
    bg: '#7A42A8',
    edge: '#522575',
    glyph: '#FBF4FF',
    particle: '#A772D6',
  },
  orange: {
    kind: 'orange',
    namePl: 'Orange',
    bg: '#DC6B19',
    edge: '#9C4408',
    glyph: '#FFF7EE',
    particle: '#F59342',
  },
  gold: {
    kind: 'gold',
    namePl: 'Golden Apple',
    bg: '#E8A817',
    edge: '#9E6900',
    glyph: '#FFFDF2',
    particle: '#FFD859',
  },
};

export const NORMAL_FRUITS: FruitKind[] = [
  'apple',
  'lemon',
  'leaf',
  'berry',
  'plum',
  'orange',
];

export interface CellData {
  kind: FruitKind;
  isGolden?: boolean;
  placedAt?: number;
}

export type BoardGrid = (CellData | null)[][];

export interface CellCoord {
  r: number;
  c: number;
}

export interface Piece {
  id: string;
  shapeId: string;
  cells: CellCoord[];
  rows: number;
  cols: number;
  kind: FruitKind;
  hasGolden?: boolean;
}

export interface HintMove {
  pieceIndex: number;
  r: number;
  c: number;
  score: number;
  linesCleared: number;
}

export interface FloatingMessage {
  id: string;
  text: string;
  subtext?: string;
  xPercent: number;
  yPercent: number;
  tone: 'normal' | 'combo' | 'gold';
}

export type GoalType = 'lines' | 'score' | 'gold' | 'fruit' | 'combo';

export type BoardPattern =
  | 'scatter'
  | 'cross'
  | 'corners'
  | 'ring'
  | 'checker'
  | 'diagonals'
  | 'twins';

export interface WorldDef {
  id: number;
  name: string;
  startLevel: number;
  endLevel: number;
  accent: string;
  tint: string;
  subtitle: string;
}

export interface LevelConfig {
  level: number;
  worldId: number;
  worldName: string;
  titlePl: string;
  goalType: GoalType;
  target: number;
  targetFruit?: FruitKind;
  descriptionPl: string;
  prefillCount: number;
  goldenOnBoard: number;
  pattern: BoardPattern;
  isMilestone: boolean;
  milestoneTier: 'none' | 'crown' | 'chapter' | 'grand';
  coinReward: number;
  threeStarMoves: number;
}

export type BuddyId = 'pip' | 'bee' | 'hedgehog' | 'bunny' | 'owl' | 'fox';

export interface BuddyDef {
  id: BuddyId;
  name: string;
  cost: number;
  tagline: string;
  bg: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  coinBonus: number;
  target: number;
  metric: 'lines' | 'gold' | 'level' | 'combo' | 'stars' | 'buddies';
}

export interface UndoSnapshot {
  board: BoardGrid;
  tray: (Piece | null)[];
  score: number;
  combo: number;
  linesCleared: number;
  goldCollected: number;
  fruitCollected: Record<FruitKind, number>;
  maxComboInRound: number;
  placementsCount: number;
  hintsLeft: number;
}

export interface SavedProgress {
  bestScore: number;
  highestLevel: number;
  totalLines: number;
  totalGold: number;
  soundEnabled: boolean;
  coins: number;
  levelStars: Record<number, number>;
  unlockedBuddies: BuddyId[];
  activeBuddy: BuddyId;
  hammerCharges: number;
  shuffleCharges: number;
  lastDailyClaim: string;
  maxComboEver: number;
  unlockedAchievements: string[];
}
