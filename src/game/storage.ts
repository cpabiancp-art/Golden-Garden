import { SavedProgress } from './types';

const STORAGE_KEY = 'zloty_sad_progress_v1';

const DEFAULT_PROGRESS: SavedProgress = {
  bestScore: 0,
  highestLevel: 1,
  totalLines: 0,
  totalGold: 0,
  soundEnabled: true,
};

export function loadProgress(): SavedProgress {
  if (typeof window === 'undefined') return { ...DEFAULT_PROGRESS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      highestLevel:
        typeof parsed.highestLevel === 'number' && parsed.highestLevel >= 1
          ? parsed.highestLevel
          : 1,
      totalLines: typeof parsed.totalLines === 'number' ? parsed.totalLines : 0,
      totalGold: typeof parsed.totalGold === 'number' ? parsed.totalGold : 0,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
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
