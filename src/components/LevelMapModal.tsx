import { useState } from 'react';
import { MAX_LEVEL, SavedProgress } from '../game/types';
import { getWorldForLevel, WORLDS } from '../game/worlds';
import { Crown, Lock, Star, X } from 'lucide-react';

interface LevelMapModalProps {
  progress: SavedProgress;
  currentLevel: number;
  onSelectLevel: (level: number) => void;
  onClose: () => void;
}

export function LevelMapModal({
  progress,
  currentLevel,
  onSelectLevel,
  onClose,
}: LevelMapModalProps) {
  const initialWorld = getWorldForLevel(
    Math.min(MAX_LEVEL, currentLevel || progress.highestLevel),
  );
  const [selectedWorldId, setSelectedWorldId] = useState(initialWorld.id);

  const world = WORLDS.find((w) => w.id === selectedWorldId) ?? WORLDS[0];
  const levels = Array.from(
    { length: world.endLevel - world.startLevel + 1 },
    (_, i) => world.startLevel + i,
  );

  const worldCompleted = levels.filter(
    (lvl) => (progress.levelStars[lvl] ?? 0) > 0,
  ).length;
  const worldStars = levels.reduce(
    (sum, lvl) => sum + (progress.levelStars[lvl] ?? 0),
    0,
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-[#24160a]/65 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-map-title"
    >
      <div className="paper-panel w-full max-w-[740px] max-h-[88dvh] rounded-[26px] p-4 sm:p-6 flex flex-col border border-[#dfd2b8] animate-pop-in">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#e1d6c1]">
          <div>
            <h2
              id="level-map-title"
              className="font-display text-2xl sm:text-3xl font-bold text-[#241b14]"
            >
              1,000 Levels Map
            </h2>
            <p className="text-sm text-[#6b5948] tabular-nums">
              Unlocked: {progress.highestLevel} / {MAX_LEVEL} · {world.name} ({worldCompleted}/100) · {worldStars} stars
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close level map"
            className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-[#e9dfcc] flex items-center justify-center text-[#5c4b3b] cursor-pointer shrink-0"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* 10 Seasonal Worlds tabs */}
        <div
          className="mt-3 flex gap-1.5 overflow-x-auto pb-2 shrink-0"
          role="tablist"
          aria-label="Orchard worlds"
        >
          {WORLDS.map((w) => {
            const active = w.id === selectedWorldId;
            const unlockedWorld = progress.highestLevel >= w.startLevel;
            return (
              <button
                key={w.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedWorldId(w.id)}
                className={`min-h-[44px] px-3.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#1f5c3f] text-white shadow-sm'
                    : unlockedWorld
                      ? 'bg-[#ede4d2] hover:bg-[#e2d6bf] text-[#241b14]'
                      : 'bg-[#f1eadc] text-[#8a7968]'
                }`}
              >
                {!unlockedWorld && <Lock className="w-3.5 h-3.5" />}
                <span>
                  {w.startLevel}–{w.endLevel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active world banner */}
        <div
          className="mt-1 px-4 py-2.5 rounded-2xl flex items-center justify-between gap-2 shrink-0"
          style={{ backgroundColor: world.tint }}
        >
          <div>
            <div className="font-bold text-base" style={{ color: world.accent }}>
              World {world.id}: {world.name}
            </div>
            <div className="text-xs text-[#5c4b3b]">{world.subtitle}</div>
          </div>
          {progress.highestLevel >= world.startLevel &&
            progress.highestLevel <= world.endLevel && (
              <button
                type="button"
                onClick={() => onSelectLevel(progress.highestLevel)}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#1f5c3f] hover:bg-[#174931] text-white text-sm font-semibold whitespace-nowrap cursor-pointer shrink-0"
              >
                Play #{progress.highestLevel}
              </button>
            )}
        </div>

        {/* 100 levels grid */}
        <div className="mt-3 flex-1 overflow-y-auto pr-1 grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2 pb-2">
          {levels.map((lvl) => {
            const stars = progress.levelStars[lvl] ?? 0;
            const isUnlocked = lvl <= progress.highestLevel;
            const isCurrent = lvl === progress.highestLevel;
            const isMilestone = lvl % 10 === 0;

            return (
              <button
                key={lvl}
                type="button"
                disabled={!isUnlocked}
                onClick={() => onSelectLevel(lvl)}
                aria-label={`Level ${lvl}${
                  isUnlocked ? `, ${stars} stars` : ', locked'
                }`}
                className={`relative min-h-[54px] rounded-xl flex flex-col items-center justify-center gap-0.5 tabular-nums transition-all ${
                  isCurrent
                    ? 'bg-[#1f5c3f] text-white ring-[3px] ring-[#f5b82e] shadow-md cursor-pointer hover:bg-[#174931]'
                    : isUnlocked
                      ? isMilestone
                        ? 'bg-[#fff2c2] hover:bg-[#ffe899] text-[#5c3d00] border border-[#e3b948] cursor-pointer'
                        : 'bg-[#f6f1e6] hover:bg-[#ece2ce] text-[#241b14] border border-[#dfd2b8] cursor-pointer'
                      : 'bg-[#ede6d8]/75 text-[#9c8c7b] cursor-not-allowed'
                }`}
              >
                {isMilestone && (
                  <Crown
                    className={`w-3 h-3 absolute top-1 right-1 ${
                      isCurrent ? 'text-[#ffe066]' : 'text-[#c48300]'
                    }`}
                  />
                )}
                <span className="text-sm font-bold leading-none">{lvl}</span>
                {isUnlocked ? (
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`w-2.5 h-2.5 ${
                          n <= stars
                            ? isCurrent
                              ? 'text-[#ffe066] fill-[#ffe066]'
                              : 'text-[#d99710] fill-[#f5b82e]'
                            : isCurrent
                              ? 'text-white/35'
                              : 'text-[#cfc2a6]'
                        }`}
                      />
                    ))}
                  </div>
                ) : (
                  <Lock className="w-3 h-3 opacity-60" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
