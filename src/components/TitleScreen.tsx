import { useState } from 'react';
import { GameMode, SavedProgress } from '../game/types';
import { Play, Volume2, VolumeX } from 'lucide-react';

interface TitleScreenProps {
  progress: SavedProgress;
  onStart: (mode: GameMode) => void;
  onToggleSound: () => void;
  onOpenPrivacy: () => void;
}

export function TitleScreen({
  progress,
  onStart,
  onToggleSound,
  onOpenPrivacy,
}: TitleScreenProps) {
  const [selectedMode, setSelectedMode] = useState<GameMode>('classic');
  const [imgError, setImgError] = useState(false);

  return (
    <div className="relative h-dvh w-full wood-surface flex flex-col items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Subtle sound button in top-right corner */}
      <button
        type="button"
        onClick={onToggleSound}
        aria-label={progress.soundEnabled ? 'Mute sound' : 'Turn sound on'}
        className="absolute top-4 right-4 sm:top-6 sm:right-6 min-h-[48px] px-4 rounded-xl bg-[#fbf8f1]/95 hover:bg-[#fbf8f1] text-[#241b14] shadow-md flex items-center gap-2 text-sm font-semibold transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5c3f] cursor-pointer whitespace-nowrap"
      >
        {progress.soundEnabled ? (
          <Volume2 className="w-5 h-5 text-[#1f5c3f]" />
        ) : (
          <VolumeX className="w-5 h-5 text-[#7a6857]" />
        )}
        <span>{progress.soundEnabled ? 'Sound' : 'Muted'}</span>
      </button>

      {/* Main storybook parchment card */}
      <main className="paper-panel w-full max-w-[540px] rounded-[28px] p-6 sm:p-9 flex flex-col items-center text-center border border-[#d8cbb2]">
        {/* Friendly orchard apple emblem */}
        <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full overflow-hidden border-[3px] border-[#dfd2b8] bg-[#f6f2e9] shadow-sm mb-4 shrink-0 flex items-center justify-center">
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

        <h1
          className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#241b14] leading-tight"
          style={{ textWrap: 'balance' }}
        >
          Golden Orchard
        </h1>

        <p className="mt-2.5 text-base sm:text-lg text-[#5c4b3b] max-w-[38ch] leading-relaxed">
          Place colorful fruit blocks, clear full rows, and gather golden apples.
          No rush, no timers — just cozy fun.
        </p>

        {/* Interactive mode selector */}
        <div
          role="tablist"
          aria-label="Game mode"
          className="mt-6 w-full max-w-[360px] grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#e7decb]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedMode === 'classic'}
            onClick={() => setSelectedMode('classic')}
            className={`min-h-[48px] px-4 rounded-xl text-base font-semibold transition-all whitespace-nowrap cursor-pointer ${
              selectedMode === 'classic'
                ? 'bg-[#fbf8f1] text-[#1f5c3f] shadow-sm'
                : 'text-[#5c4b3b] hover:text-[#241b14]'
            }`}
          >
            Relax
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={selectedMode === 'levels'}
            onClick={() => setSelectedMode('levels')}
            className={`min-h-[48px] px-4 rounded-xl text-base font-semibold transition-all whitespace-nowrap cursor-pointer ${
              selectedMode === 'levels'
                ? 'bg-[#fbf8f1] text-[#1f5c3f] shadow-sm'
                : 'text-[#5c4b3b] hover:text-[#241b14]'
            }`}
          >
            Levels ({progress.highestLevel})
          </button>
        </div>

        <p className="mt-2.5 text-sm text-[#6b5948] min-h-[20px]">
          {selectedMode === 'classic'
            ? 'Endless calm play — beat your personal best.'
            : 'Short, cheerful goals with new boards one by one.'}
        </p>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={() => onStart(selectedMode)}
          className="mt-5 w-full max-w-[360px] min-h-[60px] px-8 rounded-2xl bg-[#1f5c3f] hover:bg-[#174931] active:scale-[0.98] text-[#fffdf8] text-xl font-bold shadow-[0_8px_20px_-6px_rgba(31,92,63,0.55)] flex items-center justify-center gap-3 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5c3f]"
        >
          <Play className="w-6 h-6 fill-current" />
          <span>{selectedMode === 'classic' ? 'Play Now' : `Play Level ${progress.highestLevel}`}</span>
        </button>

        {/* Quiet unboxed personal records (Zero-Pill discipline) */}
        <div className="mt-6 pt-4 border-t border-[#e1d6c1] w-full flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-[#5c4b3b] tabular-nums">
          <span>
            Best <strong className="text-[#241b14]">{progress.bestScore}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Level <strong className="text-[#241b14]">{progress.highestLevel}</strong>
          </span>
          {progress.totalLines > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                Lines <strong className="text-[#241b14]">{progress.totalLines}</strong>
              </span>
            </>
          )}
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
