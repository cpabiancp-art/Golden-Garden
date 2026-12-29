import {
  AchievementDef,
  BOARD_SIZE,
  BoardGrid,
  BoardPattern,
  BuddyDef,
  FruitKind,
  GoalType,
  LevelConfig,
  MAX_LEVEL,
  NORMAL_FRUITS,
  WorldDef,
} from './types';

export const WORLDS: WorldDef[] = [
  {
    id: 1,
    name: 'Sunbeam Meadow',
    startLevel: 1,
    endLevel: 100,
    accent: '#2A8754',
    tint: '#E6F4EC',
    subtitle: 'Gentle warm-up harvests',
  },
  {
    id: 2,
    name: 'Honeybee Grove',
    startLevel: 101,
    endLevel: 200,
    accent: '#C98A08',
    tint: '#FFF5DA',
    subtitle: 'Sweet golden combos',
  },
  {
    id: 3,
    name: 'Berry Brook',
    startLevel: 201,
    endLevel: 300,
    accent: '#2B6CB0',
    tint: '#E8F2FC',
    subtitle: 'Cool splashing clears',
  },
  {
    id: 4,
    name: 'Blossom Terrace',
    startLevel: 301,
    endLevel: 400,
    accent: '#C2415A',
    tint: '#FCEAEF',
    subtitle: 'Springtime fruit baskets',
  },
  {
    id: 5,
    name: 'Maple Hollow',
    startLevel: 401,
    endLevel: 500,
    accent: '#C95A14',
    tint: '#FDEEE4',
    subtitle: 'Crisp autumn patterns',
  },
  {
    id: 6,
    name: 'Lantern Path',
    startLevel: 501,
    endLevel: 600,
    accent: '#7A42A8',
    tint: '#F2E9FB',
    subtitle: 'Evening orchard glow',
  },
  {
    id: 7,
    name: 'Frosty Pear',
    startLevel: 601,
    endLevel: 700,
    accent: '#1E7A8C',
    tint: '#E5F6F9',
    subtitle: 'Sparkling crisp clears',
  },
  {
    id: 8,
    name: 'Starlight Barn',
    startLevel: 701,
    endLevel: 800,
    accent: '#3F5296',
    tint: '#EBF0FA',
    subtitle: 'Big cozy streaks',
  },
  {
    id: 9,
    name: 'Rainbow Ridge',
    startLevel: 801,
    endLevel: 900,
    accent: '#B04A6E',
    tint: '#FAEAF1',
    subtitle: 'Colorful master boards',
  },
  {
    id: 10,
    name: 'Royal Orchard',
    startLevel: 901,
    endLevel: 1000,
    accent: '#9E6900',
    tint: '#FFF3CC',
    subtitle: 'Grand crown finale',
  },
];

export const BUDDIES: BuddyDef[] = [
  {
    id: 'pip',
    name: 'Pip the Apple',
    cost: 0,
    tagline: 'Cheerful orchard pal',
    bg: '#FDEAE6',
  },
  {
    id: 'bee',
    name: 'Sunny the Bee',
    cost: 60,
    tagline: 'Loves golden streaks',
    bg: '#FFF4CE',
  },
  {
    id: 'hedgehog',
    name: 'Bramble',
    cost: 120,
    tagline: 'Cozy garden collector',
    bg: '#F0E6D8',
  },
  {
    id: 'bunny',
    name: 'Clover Bunny',
    cost: 200,
    tagline: 'Hops on every combo',
    bg: '#E8F4EC',
  },
  {
    id: 'owl',
    name: 'Willow Owl',
    cost: 320,
    tagline: 'Wise hint keeper',
    bg: '#EAEBF8',
  },
  {
    id: 'fox',
    name: 'King Fox',
    cost: 500,
    tagline: 'Royal orchard legend',
    bg: '#FDECE0',
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_lines',
    title: 'Sprout Starter',
    description: 'Clear 10 full lines in total',
    coinBonus: 25,
    target: 10,
    metric: 'lines',
  },
  {
    id: 'gold_finder',
    title: 'Golden Picker',
    description: 'Gather 10 golden apples',
    coinBonus: 35,
    target: 10,
    metric: 'gold',
  },
  {
    id: 'level_10',
    title: 'First Milestone',
    description: 'Reach Level 10',
    coinBonus: 50,
    target: 10,
    metric: 'level',
  },
  {
    id: 'combo_3',
    title: 'Streak Spark',
    description: 'Hit a ×3 streak in a row',
    coinBonus: 45,
    target: 3,
    metric: 'combo',
  },
  {
    id: 'stars_30',
    title: 'Star Basket',
    description: 'Earn 30 level stars',
    coinBonus: 60,
    target: 30,
    metric: 'stars',
  },
  {
    id: 'level_50',
    title: 'Meadow Explorer',
    description: 'Reach Level 50',
    coinBonus: 90,
    target: 50,
    metric: 'level',
  },
  {
    id: 'buddy_collector',
    title: 'Best Friends',
    description: 'Unlock 3 orchard buddies',
    coinBonus: 70,
    target: 3,
    metric: 'buddies',
  },
  {
    id: 'level_100',
    title: 'World Champion',
    description: 'Complete Sunbeam Meadow (Level 101)',
    coinBonus: 150,
    target: 101,
    metric: 'level',
  },
];

export const POWERUP_COSTS = {
  hint: 15,
  hammer: 30,
  shuffle: 20,
} as const;

const LEVEL_ADJECTIVES = [
  'Sunny',
  'Sweet',
  'Cozy',
  'Golden',
  'Breezy',
  'Bright',
  'Dewy',
  'Happy',
  'Warm',
  'Fresh',
  'Sparkling',
  'Honeyed',
  'Gentle',
  'Jolly',
  'Berry',
  'Blossom',
];

const LEVEL_NOUNS = [
  'Harvest',
  'Basket',
  'Corner',
  'Orchard',
  'Row',
  'Patch',
  'Trail',
  'Picnic',
  'Meadow',
  'Garden',
  'Lantern',
  'Branch',
  'Ribbon',
  'Circle',
  'Hollow',
  'Ridge',
];

const PATTERNS: BoardPattern[] = [
  'scatter',
  'corners',
  'cross',
  'ring',
  'checker',
  'diagonals',
  'twins',
];

// Deterministic fast PRNG (Mulberry32) so Level N is always the exact same fun board
export function createSeededRng(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function getWorldForLevel(level: number): WorldDef {
  const clamped = Math.max(1, Math.min(MAX_LEVEL, level));
  const idx = Math.floor((clamped - 1) / 100);
  return WORLDS[Math.min(WORLDS.length - 1, idx)];
}

export function buildLevelConfig(rawLevel: number): LevelConfig {
  const level = Math.max(1, Math.min(MAX_LEVEL, rawLevel));
  const world = getWorldForLevel(level);
  const isMilestone = level % 10 === 0;
  const rng = createSeededRng(level * 7919 + 131);

  // Handcrafted welcoming first 5 levels so kids feel instant delight!
  if (level === 1) {
    return {
      level: 1,
      worldId: world.id,
      worldName: world.name,
      titlePl: 'First Harvest',
      goalType: 'lines',
      target: 2,
      descriptionPl: 'Clear 2 full lines',
      prefillCount: 10,
      goldenOnBoard: 1,
      pattern: 'twins',
      isMilestone: false,
      coinReward: 20,
      threeStarMoves: 10,
    };
  }
  if (level === 2) {
    return {
      level: 2,
      worldId: world.id,
      worldName: world.name,
      titlePl: 'Apple Basket',
      goalType: 'fruit',
      target: 8,
      targetFruit: 'apple',
      descriptionPl: 'Clear 8 Apples',
      prefillCount: 12,
      goldenOnBoard: 1,
      pattern: 'corners',
      isMilestone: false,
      coinReward: 20,
      threeStarMoves: 14,
    };
  }
  if (level === 3) {
    return {
      level: 3,
      worldId: world.id,
      worldName: world.name,
      titlePl: 'Golden Apples',
      goalType: 'gold',
      target: 2,
      descriptionPl: 'Collect 2 golden apples',
      prefillCount: 12,
      goldenOnBoard: 2,
      pattern: 'cross',
      isMilestone: false,
      coinReward: 25,
      threeStarMoves: 14,
    };
  }
  if (level === 4) {
    return {
      level: 4,
      worldId: world.id,
      worldName: world.name,
      titlePl: 'Sunny Score',
      goalType: 'score',
      target: 140,
      descriptionPl: 'Score 140 points',
      prefillCount: 12,
      goldenOnBoard: 1,
      pattern: 'ring',
      isMilestone: false,
      coinReward: 25,
      threeStarMoves: 12,
    };
  }
  if (level === 5) {
    return {
      level: 5,
      worldId: world.id,
      worldName: world.name,
      titlePl: 'Double Spark',
      goalType: 'combo',
      target: 2,
      descriptionPl: 'Hit a ×2 streak!',
      prefillCount: 14,
      goldenOnBoard: 2,
      pattern: 'diagonals',
      isMilestone: false,
      coinReward: 30,
      threeStarMoves: 14,
    };
  }

  // Smooth gentle scaling across all 1,000 levels (never cruelly hard!)
  const progressRatio = Math.min(1, (level - 1) / 400);
  const difficultyWave = ((level - 1) % 10) / 9; // Easy level 1 of each block, celebratory peak at 10

  const goalCycle: GoalType[] = ['lines', 'fruit', 'gold', 'score', 'combo'];
  const goalType: GoalType = isMilestone
    ? 'lines'
    : goalCycle[(level - 1 + Math.floor(level / 25)) % goalCycle.length];

  let target = 3;
  let targetFruit: FruitKind | undefined;
  let descriptionPl = '';

  if (goalType === 'lines') {
    target = Math.round(
      3 + progressRatio * 5 + difficultyWave * 2 + (isMilestone ? 2 : 0),
    );
    descriptionPl = `Clear ${target} full lines`;
  } else if (goalType === 'score') {
    target = Math.round(
      (130 + progressRatio * 340 + difficultyWave * 90) / 10,
    ) * 10;
    descriptionPl = `Score ${target} points`;
  } else if (goalType === 'gold') {
    target = Math.min(6, Math.round(2 + progressRatio * 3 + difficultyWave));
    descriptionPl = `Collect ${target} golden apples`;
  } else if (goalType === 'fruit') {
    targetFruit = NORMAL_FRUITS[Math.floor(rng() * NORMAL_FRUITS.length)];
    target = Math.min(24, Math.round(8 + progressRatio * 10 + difficultyWave * 4));
    const fruitLabel =
      targetFruit.charAt(0).toUpperCase() + targetFruit.slice(1);
    descriptionPl = `Clear ${target} ${fruitLabel}s`;
  } else {
    target = level < 35 ? 2 : 3;
    descriptionPl = `Hit a ×${target} streak!`;
  }

  const adj = LEVEL_ADJECTIVES[Math.floor(rng() * LEVEL_ADJECTIVES.length)];
  const noun = LEVEL_NOUNS[Math.floor(rng() * LEVEL_NOUNS.length)];
  const titlePl = isMilestone ? `Crown ${noun}` : `${adj} ${noun}`;

  const pattern = PATTERNS[Math.floor(rng() * PATTERNS.length)];
  const prefillCount = Math.min(22, Math.round(10 + progressRatio * 8 + difficultyWave * 3));
  const goldenOnBoard =
    goalType === 'gold'
      ? Math.min(3, Math.max(2, Math.ceil(target / 2)))
      : isMilestone
        ? 2
        : 1;

  const coinReward = isMilestone
    ? 50
    : Math.round(15 + (world.id - 1) * 2 + difficultyWave * 10);

  const threeStarMoves =
    goalType === 'lines'
      ? Math.max(10, target * 4 + 4)
      : goalType === 'score'
        ? Math.max(10, Math.round(target / 18) + 5)
        : goalType === 'fruit'
          ? Math.max(12, target + 6)
          : goalType === 'gold'
            ? Math.max(12, target * 5 + 4)
            : 14;

  return {
    level,
    worldId: world.id,
    worldName: world.name,
    titlePl,
    goalType,
    target,
    targetFruit,
    descriptionPl,
    prefillCount,
    goldenOnBoard,
    pattern,
    isMilestone,
    coinReward,
    threeStarMoves,
  };
}

function getPatternCandidates(pattern: BoardPattern): [number, number][] {
  const cells: [number, number][] = [];
  if (pattern === 'corners') {
    const corners = [
      [0, 0], [0, 1], [1, 0],
      [0, 6], [0, 7], [1, 7],
      [6, 0], [7, 0], [7, 1],
      [6, 7], [7, 6], [7, 7],
      [3, 3], [4, 4],
    ];
    corners.forEach(([r, c]) => cells.push([r, c]));
  } else if (pattern === 'cross') {
    for (let i = 1; i < BOARD_SIZE - 1; i++) {
      cells.push([3, i], [i, 4]);
    }
  } else if (pattern === 'ring') {
    for (let r = 1; r <= 6; r++) {
      for (let c = 1; c <= 6; c++) {
        if (r === 1 || r === 6 || c === 1 || c === 6) {
          cells.push([r, c]);
        }
      }
    }
  } else if (pattern === 'checker') {
    for (let r = 1; r <= 6; r++) {
      for (let c = 1; c <= 6; c++) {
        if ((r + c) % 2 === 0) cells.push([r, c]);
      }
    }
  } else if (pattern === 'diagonals') {
    for (let i = 0; i < BOARD_SIZE; i++) {
      cells.push([i, i], [i, BOARD_SIZE - 1 - i]);
    }
  } else if (pattern === 'twins') {
    for (let c = 1; c < BOARD_SIZE - 1; c++) {
      cells.push([2, c], [5, c]);
    }
  }
  return cells;
}

export function buildLevelBoard(config: LevelConfig): BoardGrid {
  const board: BoardGrid = Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => null),
  );
  const rng = createSeededRng(config.level * 104729 + 57);

  let pool = getPatternCandidates(config.pattern);
  if (pool.length === 0) {
    pool = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) pool.push([r, c]);
    }
  }

  // Deduplicate and shuffle deterministically
  const seen = new Set<string>();
  const unique: [number, number][] = [];
  for (const pair of pool) {
    const k = `${pair[0]},${pair[1]}`;
    if (!seen.has(k)) {
      seen.add(k);
      unique.push(pair);
    }
  }
  for (let i = unique.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [unique[i], unique[j]] = [unique[j], unique[i]];
  }

  // Also keep random extras if pattern has fewer slots than prefillCount
  const extras: [number, number][] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (!seen.has(`${r},${c}`)) extras.push([r, c]);
    }
  }
  for (let i = extras.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [extras[i], extras[j]] = [extras[j], extras[i]];
  }

  const ordered = [...unique, ...extras];
  let placed = 0;
  let goldenPlaced = 0;
  let targetFruitPlaced = 0;
  const desiredTargetFruit =
    config.goalType === 'fruit' ? Math.min(6, Math.ceil(config.target / 2)) : 0;

  for (const [r, c] of ordered) {
    if (placed >= config.prefillCount && goldenPlaced >= config.goldenOnBoard) {
      break;
    }
    const rowCount = board[r].filter(Boolean).length;
    const colCount = board.filter((row) => row[c] !== null).length;
    if (rowCount >= 5 || colCount >= 5) continue;

    if (goldenPlaced < config.goldenOnBoard) {
      board[r][c] = { kind: 'gold', isGolden: true };
      goldenPlaced++;
      placed++;
    } else if (config.targetFruit && targetFruitPlaced < desiredTargetFruit) {
      board[r][c] = { kind: config.targetFruit, isGolden: false };
      targetFruitPlaced++;
      placed++;
    } else {
      const kind = NORMAL_FRUITS[Math.floor(rng() * NORMAL_FRUITS.length)];
      board[r][c] = { kind, isGolden: false };
      placed++;
    }
  }

  return board;
}
