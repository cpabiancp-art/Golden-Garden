import { BuddyId, MAX_LEVEL, SavedProgress } from './types';

const STORAGE_KEY = 'zloty_sad_progress_v1';

const VALID_BUDDIES: BuddyId[] = ['pip', 'bee', 'hedgehog', 'bunny', 'owl', 'fox'];

const DEFAULT_PROGRESS: SavedProgress = {
  bestScore: 0,
  highestLevel: 1,
  totalLines: 0,
  totalGold: 0,
  soundEnabled: true,
  coins: 40, // Warm welcoming starter gift so kids can immediately explore power-ups!
  levelStars: {},
  unlockedBuddies: ['pip'],
  activeBuddy: 'pip',
  hammerCharges: 2,
  shuffleCharges: 2,
  lastDailyClaim: '',
  maxComboEver: 0,
  unlockedAchievements: [],
};

export function loadProgress(): SavedProgress {
  if (typeof window === 'undefined') return { ...DEFAULT_PROGRESS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;

    const unlocked: BuddyId[] = Array.isArray(parsed.unlockedBuddies)
      ? parsed.unlockedBuddies.filter((b): b is BuddyId =>
          VALID_BUDDIES.includes(b as BuddyId),
        )
      : ['pip'];
    if (!unlocked.includes('pip')) unlocked.unshift('pip');

    const active: BuddyId =
      parsed.activeBuddy && unlocked.includes(parsed.activeBuddy)
        ? parsed.activeBuddy
        : 'pip';

    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      highestLevel:
        typeof parsed.highestLevel === 'number' && parsed.highestLevel >= 1
          ? Math.min(MAX_LEVEL, Math.floor(parsed.highestLevel))
          : 1,
      totalLines: typeof parsed.totalLines === 'number' ? parsed.totalLines : 0,
      totalGold: typeof parsed.totalGold === 'number' ? parsed.totalGold : 0,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      coins: typeof parsed.coins === 'number' ? Math.max(0, parsed.coins) : 40,
      levelStars:
        parsed.levelStars && typeof parsed.levelStars === 'object'
          ? parsed.levelStars
          : {},
      unlockedBuddies: unlocked,
      activeBuddy: active,
      hammerCharges:
        typeof parsed.hammerCharges === 'number' ? Math.max(0, parsed.hammerCharges) : 2,
      shuffleCharges:
        typeof parsed.shuffleCharges === 'number' ? Math.max(0, parsed.shuffleCharges) : 2,
      lastDailyClaim:
        typeof parsed.lastDailyClaim === 'string' ? parsed.lastDailyClaim : '',
      maxComboEver:
        typeof parsed.maxComboEver === 'number' ? parsed.maxComboEver : 0,
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: SavedProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate(),
  ).padStart(2, '0')}`;
}
