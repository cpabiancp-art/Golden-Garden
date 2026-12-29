import { useState } from 'react';
import {
  LEVELS_PER_REALM,
  MAX_LEVEL,
  REALM_COUNT,
  SavedProgress,
} from '../game/types';
import { getWorldById, getWorldForLevel } from '../game/worlds';
import { ChevronLeft, ChevronRight, Crown, Lock, Star, X } from 'lucide-react';

interface LevelMapModalProps {
  progress: SavedProgress;
  currentLevel: number;
  onSelectLevel: (level: number) => void;
  onClose: () => void;
}

const PAGE_SIZE = 100;
const REALMS_PER_ERA = 100;

export function LevelMapModal({
  progress,
  currentLevel,
  onSelectLevel,
  onClose,
}: LevelMapModalProps) {
  const safeStartLevel = Math.max(
    1,
    Math.min(MAX_LEVEL, currentLevel || progress.highestLevel),
  );
  const initialPage = Math.floor((safeStartLevel - 1) / PAGE_SIZE);
  const [page, setPage] = useState(initialPage);
  const [jumpInput, setJumpInput] = useState('');

  const pageStart = page * PAGE_SIZE + 1;
  const pageEnd = Math.min(MAX_LEVEL, pageStart + PAGE_SIZE - 1);
  const maxPage = Math.floor((MAX_LEVEL - 1) / PAGE_SIZE);
  const world = getWorldForLevel(pageStart);
  const activeEra = Math.floor((world.id - 1) / REALMS_PER_ERA);

  const levels = Array.from(
    { length: pageEnd - pageStart + 1 },
    (_, i) => pageStart + i,
  );

  const pageCompleted = levels.filter(
    (lvl) => (progress.levelStars[lvl] ?? 0) > 0,
  ).length;
  const pageStars = levels.reduce(
    (sum, lvl) => sum + (progress.levelStars[lvl] ?? 0),
    0,
  );

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(jumpInput.replace(/[^0-9]/g, ''), 10);
    if (!Number.isFinite(num) || num < 1) return;
    const clamped = Math.min(MAX_LEVEL, num);
    setPage(Math.floor((clamped - 1) / PAGE_SIZE));
    setJumpInput('');
  };

  const jumpToRealm = (realmId: number) => {
    const targetWorld = getWorldById(realmId);
    setPage(Math.floor((targetWorld.startLevel - 1) / PAGE_SIZE));
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#24160a]/65 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-map-title"
    >
      <div className="paper-panel w-full max-w-[780px] max-h-[89dvh] rounded-[26px] p-4 sm:p-6 flex flex-col border border-[#dfd2b8] animate-pop-in">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#e1d6c1]">
          <div>
            <h2
              id="level-map-title"
              className="font-display text-2xl sm:text-3xl font-bold text-[#241b14]"
            >
              1,000 Realms · 1M Levels
            </h2>
            <p className="text-xs sm:text-sm text-[#6b5948] tabular-nums">
              Realm {world.id.toLocaleString()} / {REALM_COUNT.toLocaleString()} ·
              Unlocked: {progress.highestLevel.toLocaleString()} /{' '}
              {MAX_LEVEL.toLocaleString()} · {pageCompleted}/100 · {pageStars} stars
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

        {/* 10 Realm Eras (100 realms each = 1,000 realms total!) */}
        <div
          className="mt-3 flex gap-1.5 overflow-x-auto pb-1.5 shrink-0"
          role="tablist"
          aria-label="Realm groups"
        >
          {Array.from({ length: 10 }, (_, eraIdx) => {
            const rStart = eraIdx * REALMS_PER_ERA + 1;
            const rEnd = rStart + REALMS_PER_ERA - 1;
            const active = eraIdx === activeEra;
            const unlockedEra =
              progress.highestLevel >= (rStart - 1) * LEVELS_PER_REALM + 1;
            return (
              <button
                key={rStart}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => jumpToRealm(rStart)}
                className={`min-h-[40px] px-2.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer flex items-center gap-1 tabular-nums ${
                  active
                    ? 'bg-[#1f5c3f] text-white shadow-sm'
                    : unlockedEra
                      ? 'bg-[#ede4d2] hover:bg-[#e2d6bf] text-[#241b14]'
                      : 'bg-[#f1eadc] text-[#8a7968]'
                }`}
              >
                {!unlockedEra && <Lock className="w-3 h-3" />}
                <span>
                  R{rStart}–{rEnd}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Realm + Chapter stepper + Jump to Level # */}
        <div
          className="mt-2 px-3 py-2.5 rounded-2xl flex flex-wrap items-center justify-between gap-2 shrink-0"
          style={{ backgroundColor: world.tint }}
        >
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={world.id <= 1}
              onClick={() => jumpToRealm(world.id - 1)}
              aria-label="Previous realm"
              title="Previous realm"
              className="min-w-[36px] min-h-[38px] rounded-xl bg-white/85 hover:bg-white disabled:opacity-40 flex items-center justify-center text-[#241b14] cursor-pointer disabled:cursor-not-allowed text-xs font-bold"
            >
              «
            </button>
            <button
              type="button"
              disabled={page <= 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              aria-label="Previous 100 levels"
              className="min-w-[36px] min-h-[38px] rounded-xl bg-white/85 hover:bg-white disabled:opacity-40 flex items-center justify-center text-[#241b14] cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="px-1.5">
              <div
                className="font-bold text-sm leading-tight tabular-nums"
                style={{ color: world.accent }}
              >
                Realm {world.id}: {world.name}
              </div>
              <div className="text-[11px] text-[#5c4b3b] tabular-nums">
                Levels {pageStart.toLocaleString()}–{pageEnd.toLocaleString()} ·{' '}
                {world.subtitle}
              </div>
            </div>
            <button
              type="button"
              disabled={page >= maxPage}
              onClick={() => setPage((p) => Math.min(maxPage, p + 1))}
              aria-label="Next 100 levels"
              className="min-w-[36px] min-h-[38px] rounded-xl bg-white/85 hover:bg-white disabled:opacity-40 flex items-center justify-center text-[#241b14] cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              type="button"
              disabled={world.id >= REALM_COUNT}
              onClick={() => jumpToRealm(world.id + 1)}
              aria-label="Next realm"
              title="Next realm"
              className="min-w-[36px] min-h-[38px] rounded-xl bg-white/85 hover:bg-white disabled:opacity-40 flex items-center justify-center text-[#241b14] cursor-pointer disabled:cursor-not-allowed text-xs font-bold"
            >
              »
            </button>
          </div>

          <form onSubmit={handleJump} className="flex items-center gap-1.5">
            <input
              type="text"
              inputMode="numeric"
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
              placeholder="Level #"
              aria-label="Jump to level number"
              className="w-24 min-h-[38px] px-2.5 rounded-xl bg-white border border-[#d8cbb2] text-sm text-[#241b14] tabular-nums focus:outline-2 focus:outline-[#1f5c3f]"
            />
            <button
              type="submit"
              className="min-h-[38px] px-3 rounded-xl bg-[#1f5c3f] hover:bg-[#174931] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Go
            </button>
            <button
              type="button"
              onClick={() => {
                setPage(Math.floor((progress.highestLevel - 1) / PAGE_SIZE));
                onSelectLevel(progress.highestLevel);
              }}
              className="min-h-[38px] px-3 rounded-xl bg-[#d99710] hover:bg-[#be8209] text-white text-xs font-bold cursor-pointer whitespace-nowrap tabular-nums"
            >
              Play #{progress.highestLevel.toLocaleString()}
            </button>
          </form>
        </div>

        {/* 100 levels grid for the active chapter */}
        <div className="mt-3 flex-1 overflow-y-auto pr-1 grid grid-cols-4 sm:grid-cols-6 md:grid-cols-10 gap-1.5 sm:gap-2 pb-2">
          {levels.map((lvl) => {
            const stars = progress.levelStars[lvl] ?? 0;
            const isUnlocked = lvl <= progress.highestLevel;
            const isCurrent = lvl === progress.highestLevel;
            const isGrand = lvl % 1000 === 0;
            const isChapter = lvl % 100 === 0;
            const isCrown = lvl % 10 === 0;

            return (
              <button
                key={lvl}
                type="button"
                disabled={!isUnlocked}
                onClick={() => onSelectLevel(lvl)}
                aria-label={`Level ${lvl.toLocaleString()}${
                  isUnlocked ? `, ${stars} stars` : ', locked'
                }`}
                className={`relative min-h-[54px] rounded-xl flex flex-col items-center justify-center gap-0.5 px-1 tabular-nums transition-all ${
                  isCurrent
                    ? 'bg-[#1f5c3f] text-white ring-[3px] ring-[#f5b82e] shadow-md cursor-pointer hover:bg-[#174931]'
                    : isUnlocked
                      ? isGrand || isChapter
                        ? 'bg-[#ffe899] hover:bg-[#ffdf73] text-[#5c3d00] border border-[#d99710] cursor-pointer'
                        : isCrown
                          ? 'bg-[#fff2c2] hover:bg-[#ffe899] text-[#5c3d00] border border-[#e3b948] cursor-pointer'
                          : 'bg-[#f6f1e6] hover:bg-[#ece2ce] text-[#241b14] border border-[#dfd2b8] cursor-pointer'
                      : 'bg-[#ede6d8]/75 text-[#9c8c7b] cursor-not-allowed'
                }`}
              >
                {isCrown && (
                  <Crown
                    className={`w-3 h-3 absolute top-0.5 right-0.5 ${
                      isCurrent
                        ? 'text-[#ffe066]'
                        : isGrand
                          ? 'text-[#9e4700]'
                          : 'text-[#c48300]'
                    }`}
                  />
                )}
                <span
                  className={`${
                    lvl >= 100_000 ? 'text-[11px]' : lvl >= 10_000 ? 'text-xs' : 'text-sm'
                  } font-bold leading-none`}
                >
                  {lvl.toLocaleString()}
                </span>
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
