import {
  AchievementDef,
  BOARD_SIZE,
  BoardGrid,
  BoardPattern,
  BuddyDef,
  FruitKind,
  GoalType,
  LevelConfig,
  LEVELS_PER_REALM,
  MAX_LEVEL,
  NORMAL_FRUITS,
  REALM_COUNT,
  WorldDef,
} from './types';

const REALM_PREFIXES = [
  'Sunbeam',
  'Honeybee',
  'Berry',
  'Blossom',
  'Maple',
  'Lantern',
  'Frosty',
  'Starlight',
  'Rainbow',
  'Royal',
  'Amber',
  'Emerald',
  'Golden',
  'Velvet',
  'Dewdrop',
  'Cedar',
  'Whispering',
  'Clover',
  'Harvest',
  'Silver',
  'Breezy',
  'Cinnamon',
  'Morning',
  'Twilight',
  'Apricot',
  'Willow',
  'Buttercup',
  'Moonlit',
  'Orchid',
  'Pebble',
  'Saffron',
  'Lavender',
  'Heather',
  'Mossy',
  'Thistle',
  'Meadowlark',
  'Sunlit',
  'Crisp',
  'Coral',
  'Misty',
];

const REALM_PLACES = [
  'Meadow',
  'Grove',
  'Brook',
  'Terrace',
  'Hollow',
  'Path',
  'Pear',
  'Barn',
  'Ridge',
  'Orchard',
  'Garden',
  'Valley',
  'Hill',
  'Glade',
  'Arbor',
  'Haven',
  'Lane',
  'Pond',
  'Creek',
  'Knoll',
  'Vista',
  'Courtyard',
  'Pasture',
  'Pavilion',
  'Sanctuary',
];

const REALM_PALETTES: { accent: string; tint: string; subtitle: string }[] = [
  { accent: '#2A8754', tint: '#E6F4EC', subtitle: 'Sunlit rolling harvests' },
  { accent: '#C98A08', tint: '#FFF5DA', subtitle: 'Sweet golden combos' },
  { accent: '#2B6CB0', tint: '#E8F2FC', subtitle: 'Cool splashing clears' },
  { accent: '#C2415A', tint: '#FCEAEF', subtitle: 'Springtime fruit baskets' },
  { accent: '#C95A14', tint: '#FDEEE4', subtitle: 'Crisp autumn patterns' },
  { accent: '#7A42A8', tint: '#F2E9FB', subtitle: 'Evening orchard glow' },
  { accent: '#1E7A8C', tint: '#E5F6F9', subtitle: 'Sparkling crisp clears' },
  { accent: '#3F5296', tint: '#EBF0FA', subtitle: 'Big cozy streaks' },
  { accent: '#B04A6E', tint: '#FAEAF1', subtitle: 'Colorful master boards' },
  { accent: '#9E6900', tint: '#FFF3CC', subtitle: 'Grand crown orchard' },
];

const ALL_REALM_NAMES: string[] = (() => {
  const flagship: string[] = [];
  const flagshipSet = new Set<string>();
  for (let i = 0; i < 10; i++) {
    const key = `${i},${i}`;
    flagshipSet.add(key);
    flagship.push(`${REALM_PREFIXES[i]} ${REALM_PLACES[i]}`);
  }
  const rest: string[] = [];
  for (let l = 0; l < REALM_PLACES.length; l++) {
    for (let p = 0; p < REALM_PREFIXES.length; p++) {
      const key = `${p},${l}`;
      if (!flagshipSet.has(key)) {
        rest.push(`${REALM_PREFIXES[p]} ${REALM_PLACES[l]}`);
      }
    }
  }
  return [...flagship, ...rest];
})();

export const WORLDS: WorldDef[] = Array.from({ length: REALM_COUNT }, (_, idx) => {
  const id = idx + 1;
  const startLevel = idx * LEVELS_PER_REALM + 1;
  const endLevel = Math.min(MAX_LEVEL, id * LEVELS_PER_REALM);
  const palette = REALM_PALETTES[idx % REALM_PALETTES.length];
  return {
    id,
    name: ALL_REALM_NAMES[idx],
    startLevel,
    endLevel,
    accent: palette.accent,
    tint: palette.tint,
    subtitle: palette.subtitle,
  };
});

export function getWorldById(worldId: number): WorldDef {
  const clamped = Math.max(1, Math.min(REALM_COUNT, Math.floor(worldId)));
  return WORLDS[clamped - 1];
}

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
    description: 'Clear 25 full lines in total',
    coinBonus: 30,
    target: 25,
    metric: 'lines',
  },
  {
    id: 'gold_finder',
    title: 'Golden Picker',
    description: 'Gather 20 golden apples',
    coinBonus: 45,
    target: 20,
    metric: 'gold',
  },
  {
    id: 'level_10',
    title: 'First Milestone',
    description: 'Reach Level 10',
    coinBonus: 60,
    target: 10,
    metric: 'level',
  },
  {
    id: 'combo_3',
    title: 'Streak Spark',
    description: 'Hit a ×3 streak in a row',
    coinBonus: 55,
    target: 3,
    metric: 'combo',
  },
  {
    id: 'stars_50',
    title: 'Star Basket',
    description: 'Earn 50 level stars',
    coinBonus: 80,
    target: 50,
    metric: 'stars',
  },
  {
    id: 'level_100',
    title: 'Chapter Hero',
    description: 'Reach Level 100',
    coinBonus: 150,
    target: 100,
    metric: 'level',
  },
  {
    id: 'buddy_collector',
    title: 'Best Friends',
    description: 'Unlock 3 orchard buddies',
    coinBonus: 80,
    target: 3,
    metric: 'buddies',
  },
  {
    id: 'level_1000',
    title: 'Realm 2 Traveler',
    description: 'Reach Level 1,001 (Realm 2)',
    coinBonus: 350,
    target: 1001,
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
  'Amber',
  'Crisp',
  'Velvet',
  'Misty',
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
  'Terrace',
  'Grove',
  'Valley',
  'Crown',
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

// Deterministic fast PRNG (Mulberry32) so any of 1,000,000 levels is generated in < 0.01ms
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
  const clamped = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level)));
  const idx = Math.floor((clamped - 1) / LEVELS_PER_REALM);
  return WORLDS[Math.min(WORLDS.length - 1, idx)];
}

export function buildLevelConfig(rawLevel: number): LevelConfig {
  const level = Math.max(1, Math.min(MAX_LEVEL, Math.floor(rawLevel)));
  const world = getWorldForLevel(level);
  const milestoneTier: LevelConfig['milestoneTier'] =
    level % 1000 === 0
      ? 'grand'
      : level % 100 === 0
        ? 'chapter'
        : level % 10 === 0
          ? 'crown'
          : 'none';
  const isMilestone = milestoneTier !== 'none';
  const rng = createSeededRng((level * 7919 + 131) ^ (level >>> 4));

  // Handcrafted, satisfying opening 5 levels (longer than tiny 2-move intros!)
  if (level === 1) {
    return {
      level: 1,
      worldId: world.id,
      worldName: world.name,
      titlePl: 'First Harvest',
      goalType: 'lines',
      target: 5,
      descriptionPl: 'Clear 5 full lines',
      prefillCount: 12,
      goldenOnBoard: 1,
      pattern: 'twins',
      isMilestone: false,
      milestoneTier: 'none',
      coinReward: 25,
      threeStarMoves: 18,
    };
  }
  if (level === 2) {
    return {
      level: 2,
      worldId: world.id,
      worldName: world.name,
      titlePl: 'Apple Basket',
      goalType: 'fruit',
      target: 18,
      targetFruit: 'apple',
      descriptionPl: 'Clear 18 Apples',
      prefillCount: 14,
      goldenOnBoard: 1,
      pattern: 'corners',
      isMilestone: false,
      milestoneTier: 'none',
      coinReward: 30,
      threeStarMoves: 26,
    };
  }
  if (level === 3) {
    return {
      level: 3,
      worldId: world.id,
      worldName: world.name,
      titlePl: 'Golden Apples',
      goalType: 'gold',
      target: 4,
      descriptionPl: 'Collect 4 golden apples',
      prefillCount: 14,
      goldenOnBoard: 2,
      pattern: 'cross',
      isMilestone: false,
      milestoneTier: 'none',
      coinReward: 35,
      threeStarMoves: 26,
    };
  }
  if (level === 4) {
    return {
      level: 4,
      worldId: world.id,
      worldName: world.name,
      titlePl: 'Sunny Score',
      goalType: 'score',
      target: 320,
      descriptionPl: 'Score 320 points',
      prefillCount: 14,
      goldenOnBoard: 2,
      pattern: 'ring',
      isMilestone: false,
      milestoneTier: 'none',
      coinReward: 35,
      threeStarMoves: 22,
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
      prefillCount: 16,
      goldenOnBoard: 2,
      pattern: 'diagonals',
      isMilestone: false,
      milestoneTier: 'none',
      coinReward: 40,
      threeStarMoves: 22,
    };
  }

  // Logarithmic long-arc scaling across 1,000,000 levels so every stage feels
  // meaty, cozy, and deeply rewarding without ever becoming impossible!
  const logProgress = Math.min(1, Math.log10(level) / 6); // 0 → 1 across 1..1,000,000
  const difficultyWave = ((level - 1) % 10) / 9;
  const chapterWave = (Math.floor((level - 1) / 10) % 10) / 9;

  const goalCycle: GoalType[] = ['lines', 'fruit', 'gold', 'score', 'combo'];
  const goalType: GoalType =
    milestoneTier === 'grand'
      ? 'score'
      : isMilestone
        ? 'lines'
        : goalCycle[(level - 1 + Math.floor(level / 37)) % goalCycle.length];

  let target = 7;
  let targetFruit: FruitKind | undefined;
  let descriptionPl = '';

  const milestoneBoost =
    milestoneTier === 'grand'
      ? 10
      : milestoneTier === 'chapter'
        ? 6
        : milestoneTier === 'crown'
          ? 3
          : 0;

  if (goalType === 'lines') {
    target = Math.round(
      7 + logProgress * 12 + difficultyWave * 3 + chapterWave * 2 + milestoneBoost,
    );
    descriptionPl = `Clear ${target} full lines`;
  } else if (goalType === 'score') {
    const raw =
      360 +
      logProgress * 1100 +
      difficultyWave * 180 +
      chapterWave * 120 +
      milestoneBoost * 55;
    target = Math.round(raw / 20) * 20;
    descriptionPl = `Score ${target.toLocaleString()} points`;
  } else if (goalType === 'gold') {
    target = Math.min(
      14,
      Math.round(4 + logProgress * 7 + difficultyWave * 2 + Math.floor(milestoneBoost / 3)),
    );
    descriptionPl = `Collect ${target} golden apples`;
  } else if (goalType === 'fruit') {
    targetFruit = NORMAL_FRUITS[Math.floor(rng() * NORMAL_FRUITS.length)];
    target = Math.min(
      54,
      Math.round(18 + logProgress * 24 + difficultyWave * 6 + chapterWave * 4),
    );
    const fruitLabel =
      targetFruit.charAt(0).toUpperCase() + targetFruit.slice(1);
    descriptionPl = `Clear ${target} ${fruitLabel}s`;
  } else {
    target = level < 30 ? 2 : level < 1500 ? 3 : 4;
    descriptionPl = `Hit a ×${target} streak!`;
  }

  const adj = LEVEL_ADJECTIVES[Math.floor(rng() * LEVEL_ADJECTIVES.length)];
  const noun = LEVEL_NOUNS[Math.floor(rng() * LEVEL_NOUNS.length)];
  const titlePl =
    milestoneTier === 'grand'
      ? `Grand ${noun}`
      : milestoneTier === 'chapter'
        ? `Royal ${noun}`
        : milestoneTier === 'crown'
          ? `Crown ${noun}`
          : `${adj} ${noun}`;

  const pattern = PATTERNS[Math.floor(rng() * PATTERNS.length)];
  const prefillCount = Math.min(
    24,
    Math.round(12 + logProgress * 9 + difficultyWave * 3),
  );
  const goldenOnBoard =
    goalType === 'gold'
      ? Math.min(4, Math.max(2, Math.ceil(target / 3)))
      : milestoneTier === 'grand'
        ? 3
        : isMilestone
          ? 2
          : 1;

  const coinReward =
    milestoneTier === 'grand'
      ? 400
      : milestoneTier === 'chapter'
        ? 150
        : milestoneTier === 'crown'
          ? 60
          : Math.round(25 + logProgress * 25 + difficultyWave * 10);

  const threeStarMoves =
    goalType === 'lines'
      ? Math.max(18, target * 4 + 4)
      : goalType === 'score'
        ? Math.max(18, Math.round(target / 22) + 8)
        : goalType === 'fruit'
          ? Math.max(22, Math.round(target * 1.4) + 6)
          : goalType === 'gold'
            ? Math.max(20, target * 5 + 6)
            : target * 9 + 6;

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
    milestoneTier,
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
  const rng = createSeededRng((config.level * 104729 + 57) ^ (config.level >>> 3));

  let pool = getPatternCandidates(config.pattern);
  if (pool.length === 0) {
    pool = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) pool.push([r, c]);
    }
  }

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
    config.goalType === 'fruit' ? Math.min(8, Math.ceil(config.target / 3)) : 0;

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
