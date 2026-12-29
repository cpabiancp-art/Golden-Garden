import { useState } from 'react';
import { GameMode, MAX_LEVEL, SavedProgress } from '../game/types';
import { getWorldForLevel } from '../game/worlds';
import { BuddyIcon } from './BuddyIcon';
import {
  Coins,
  Gift,
  Map,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface TitleScreenProps {
  progress: SavedProgress;
  dailyReady: boolean;
  onStart: (mode: GameMode, level?: number) => void;
  onToggleSound: () => void;
  onOpenPrivacy: () => void;
  onOpenLevelMap: () => void;
  onOpenRewards: () => void;
  onClaimDaily: () => void;
}

export function TitleScreen({
  progress,
  dailyReady,
  onStart,
  onToggleSound,
  onOpenPrivacy,
  onOpenLevelMap,
  onOpenRewards,
  onClaimDaily,
}: TitleScreenProps) {
  const [selectedMode, setSelectedMode] = useState<GameMode>('levels');
  const [imgError, setImgError] = useState(false);

  const currentWorld = getWorldForLevel(progress.highestLevel);
  const totalStars = Object.values(progress.levelStars).reduce(
    (sum, s) => sum + s,
    0,
  );

  return (
    <div className="relative h-dvh w-full wood-surface flex flex-col items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Top corner controls: Coins + Sound */}
      <div className="absolute top-3 left-3 right-3 sm:top-5 sm:left-6 sm:right-6 flex items-center justify-between gap-2 pointer-events-none">
        <button
          type="button"
          onClick={onOpenRewards}
          aria-label="Open buddies and coin shop"
          className="pointer-events-auto min-h-[46px] px-3.5 rounded-xl bg-[#fbf8f1]/95 hover:bg-[#fbf8f1] text-[#241b14] shadow-md flex items-center gap-2 text-sm font-bold transition-transform active:scale-95 cursor-pointer tabular-nums"
        >
          <Coins className="w-5 h-5 text-[#e5a31d]" />
          <span>{progress.coins}</span>
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={progress.soundEnabled ? 'Mute sound' : 'Turn sound on'}
          className="pointer-events-auto min-h-[46px] px-3.5 rounded-xl bg-[#fbf8f1]/95 hover:bg-[#fbf8f1] text-[#241b14] shadow-md flex items-center gap-2 text-sm font-semibold transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5c3f] cursor-pointer whitespace-nowrap"
        >
          {progress.soundEnabled ? (
            <Volume2 className="w-5 h-5 text-[#1f5c3f]" />
          ) : (
            <VolumeX className="w-5 h-5 text-[#7a6857]" />
          )}
          <span className="hidden sm:inline">
            {progress.soundEnabled ? 'Sound' : 'Muted'}
          </span>
        </button>
      </div>

      {/* Main storybook parchment card */}
      <main className="paper-panel w-full max-w-[540px] rounded-[28px] p-5 sm:p-8 flex flex-col items-center text-center border border-[#d8cbb2]">
        {/* Friendly orchard apple emblem with active buddy peeking at the corner */}
        <div className="relative mb-3">
          <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full overflow-hidden border-[3px] border-[#dfd2b8] bg-[#f6f2e9] shadow-sm flex items-center justify-center">
            {!imgError ? (
              <img
                src="/src/assets/images/golden_apple_emblem_1798582417686.jpg"
                alt="Smiling golden apple resting on a woven coaster"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover scale-105"
              />
            ) : (
              <svg viewBox="0 0 80 80" className="w-20 h-20" aria-hidden="true">
                <circle cx="40" cy="44" r="24" fill="#d94f3a" />
                <path d="M40 20c0-7 6-11 11-11" stroke="#5b3a22" strokeWidth="4" strokeLinecap="round" fill="none" />
                <ellipse cx="49" cy="18" rx="9" ry="5" transform="rotate(-22 49 18)" fill="#2a8754" />
              </svg>
            )}
          </div>
          <button
            type="button"
            onClick={onOpenRewards}
            aria-label="Change orchard buddy"
            className="absolute -bottom-1 -right-2 w-12 h-12 rounded-full bg-[#fffdf7] border-2 border-[#e2c268] shadow-md flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
          >
            <BuddyIcon id={progress.activeBuddy} className="w-9 h-9" />
          </button>
        </div>

        <h1
          className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#241b14] leading-tight"
          style={{ textWrap: 'balance' }}
        >
          Golden Orchard
        </h1>

        <p className="mt-1.5 text-sm sm:text-base text-[#5c4b3b] max-w-[40ch] leading-relaxed">
          {MAX_LEVEL.toLocaleString()} longer, richer orchard levels across 1,000
          unique realms. Collect stars, coins, and cute friends!
        </p>

        {/* Daily Harvest Gift banner (shown once per day when ready) */}
        {dailyReady && (
          <button
            type="button"
            onClick={onClaimDaily}
            className="mt-3.5 w-full max-w-[380px] min-h-[48px] px-4 rounded-2xl bg-[#fff0ba] hover:bg-[#ffe591] border border-[#e3b845] text-[#6b4600] text-sm sm:text-base font-bold flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer shadow-sm"
          >
            <Gift className="w-5 h-5 text-[#c48300]" />
            <span>Claim Daily Gift (+50 coins & +2 hints)</span>
          </button>
        )}

        {/* Interactive mode selector */}
        <div
          role="tablist"
          aria-label="Game mode"
          className="mt-4 w-full max-w-[380px] grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#e7decb]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedMode === 'levels'}
            onClick={() => setSelectedMode('levels')}
            className={`min-h-[46px] px-3 rounded-xl text-base font-semibold transition-all whitespace-nowrap cursor-pointer ${
              selectedMode === 'levels'
                ? 'bg-[#fbf8f1] text-[#1f5c3f] shadow-sm'
                : 'text-[#5c4b3b] hover:text-[#241b14]'
            }`}
          >
            1M Levels
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={selectedMode === 'classic'}
            onClick={() => setSelectedMode('classic')}
            className={`min-h-[46px] px-3 rounded-xl text-base font-semibold transition-all whitespace-nowrap cursor-pointer ${
              selectedMode === 'classic'
                ? 'bg-[#fbf8f1] text-[#1f5c3f] shadow-sm'
                : 'text-[#5c4b3b] hover:text-[#241b14]'
            }`}
          >
            Relax Mode
          </button>
        </div>

        <p className="mt-1.5 text-xs sm:text-sm text-[#6b5948]">
          {selectedMode === 'levels'
            ? `Realm ${currentWorld.id}: ${currentWorld.name} · Level ${progress.highestLevel.toLocaleString()}`
            : 'Endless calm play — beat your personal best.'}
        </p>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={() =>
            onStart(selectedMode, selectedMode === 'levels' ? progress.highestLevel : undefined)
          }
          className="mt-3.5 w-full max-w-[380px] min-h-[58px] px-8 rounded-2xl bg-[#1f5c3f] hover:bg-[#174931] active:scale-[0.98] text-[#fffdf8] text-xl font-bold shadow-[0_8px_20px_-6px_rgba(31,92,63,0.55)] flex items-center justify-center gap-3 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5c3f]"
        >
          <Play className="w-6 h-6 fill-current" />
          <span>
            {selectedMode === 'levels'
              ? `Play Level ${progress.highestLevel.toLocaleString()}`
              : 'Play Relax Mode'}
          </span>
        </button>

        {/* Map & Buddies quick buttons */}
        <div className="mt-2.5 w-full max-w-[380px] grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenLevelMap}
            className="min-h-[46px] px-3 rounded-xl bg-[#ede4d2] hover:bg-[#e1d5bd] text-[#241b14] text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
          >
            <Map className="w-4 h-4 text-[#1f5c3f]" />
            <span>Level Map</span>
          </button>
          <button
            type="button"
            onClick={onOpenRewards}
            className="min-h-[46px] px-3 rounded-xl bg-[#ede4d2] hover:bg-[#e1d5bd] text-[#241b14] text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 text-[#c48300]" />
            <span>Buddies & Shop</span>
          </button>
        </div>

        {/* Quiet unboxed personal records (Zero-Pill discipline) */}
        <div className="mt-4 pt-3 border-t border-[#e1d6c1] w-full flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#5c4b3b] tabular-nums">
          <span>
            Best <strong className="text-[#241b14]">{progress.bestScore}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Stars <strong className="text-[#241b14]">{totalStars}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Friends{' '}
            <strong className="text-[#241b14]">
              {progress.unlockedBuddies.length}/6
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="text-[#5c4b3b] hover:text-[#1f5c3f] underline underline-offset-2 cursor-pointer"
          >
            Privacy
          </button>
        </div>
      </main>
    </div>
  );
}
