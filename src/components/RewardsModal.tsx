import { useState } from 'react';
import { BuddyId, SavedProgress } from '../game/types';
import { ACHIEVEMENTS, BUDDIES, POWERUP_COSTS } from '../game/worlds';
import { BuddyIcon } from './BuddyIcon';
import { Check, Coins, Hammer, RefreshCw, Trophy, X } from 'lucide-react';

interface RewardsModalProps {
  progress: SavedProgress;
  onSelectBuddy: (id: BuddyId) => void;
  onBuyBuddy: (id: BuddyId) => void;
  onBuyPowerup: (kind: 'hammer' | 'shuffle') => void;
  onClose: () => void;
}

export function RewardsModal({
  progress,
  onSelectBuddy,
  onBuyBuddy,
  onBuyPowerup,
  onClose,
}: RewardsModalProps) {
  const [tab, setTab] = useState<'buddies' | 'trophies'>('buddies');

  const totalStars = Object.values(progress.levelStars).reduce(
    (sum, s) => sum + s,
    0,
  );

  const getMetricValue = (metric: (typeof ACHIEVEMENTS)[number]['metric']) => {
    switch (metric) {
      case 'lines':
        return progress.totalLines;
      case 'gold':
        return progress.totalGold;
      case 'level':
        return progress.highestLevel;
      case 'combo':
        return progress.maxComboEver;
      case 'stars':
        return totalStars;
      case 'buddies':
        return progress.unlockedBuddies.length;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#24160a]/65 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rewards-title"
    >
      <div className="paper-panel w-full max-w-[600px] max-h-[86dvh] rounded-[26px] p-5 sm:p-6 flex flex-col border border-[#dfd2b8] animate-pop-in">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#e1d6c1]">
          <div className="flex items-center gap-3">
            <h2
              id="rewards-title"
              className="font-display text-2xl sm:text-3xl font-bold text-[#241b14]"
            >
              Buddies & Shop
            </h2>
            <div className="flex items-center gap-1 text-base font-bold text-[#8f5e00] tabular-nums">
              <Coins className="w-5 h-5 text-[#e5a31d]" />
              <span>{progress.coins}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rewards"
            className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-[#e9dfcc] flex items-center justify-center text-[#5c4b3b] cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          className="mt-3 grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#e7decb] shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'buddies'}
            onClick={() => setTab('buddies')}
            className={`min-h-[44px] rounded-xl text-base font-semibold cursor-pointer transition-all ${
              tab === 'buddies'
                ? 'bg-[#fbf8f1] text-[#1f5c3f] shadow-sm'
                : 'text-[#5c4b3b] hover:text-[#241b14]'
            }`}
          >
            Buddies & Helpers
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'trophies'}
            onClick={() => setTab('trophies')}
            className={`min-h-[44px] rounded-xl text-base font-semibold cursor-pointer transition-all ${
              tab === 'trophies'
                ? 'bg-[#fbf8f1] text-[#1f5c3f] shadow-sm'
                : 'text-[#5c4b3b] hover:text-[#241b14]'
            }`}
          >
            Trophies ({progress.unlockedAchievements.length}/{ACHIEVEMENTS.length})
          </button>
        </div>

        <div className="mt-4 flex-1 overflow-y-auto pr-1 space-y-5">
          {tab === 'buddies' ? (
            <>
              {/* Power-ups row */}
              <div>
                <h3 className="text-sm font-semibold text-[#6b5948] mb-2">
                  Orchard Helpers
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={progress.coins < POWERUP_COSTS.hammer}
                    onClick={() => onBuyPowerup('hammer')}
                    className="p-3.5 rounded-2xl bg-[#f6efe0] hover:bg-[#eee4ce] disabled:opacity-50 border border-[#dfd2b8] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-[#fdeae6] text-[#c2413a] flex items-center justify-center shrink-0">
                        <Hammer className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="font-bold text-[#241b14]">
                          Pop Hammer
                        </div>
                        <div className="text-xs text-[#6b5948]">
                          Remove any 1 tile · Have {progress.hammerCharges}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 font-bold text-[#8f5e00] tabular-nums shrink-0">
                      <Coins className="w-4 h-4 text-[#e5a31d]" />
                      {POWERUP_COSTS.hammer}
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={progress.coins < POWERUP_COSTS.shuffle}
                    onClick={() => onBuyPowerup('shuffle')}
                    className="p-3.5 rounded-2xl bg-[#f6efe0] hover:bg-[#eee4ce] disabled:opacity-50 border border-[#dfd2b8] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-[#e6f3ec] text-[#1f5c3f] flex items-center justify-center shrink-0">
                        <RefreshCw className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="font-bold text-[#241b14]">
                          Fresh Basket
                        </div>
                        <div className="text-xs text-[#6b5948]">
                          Swap all 3 blocks · Have {progress.shuffleCharges}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 font-bold text-[#8f5e00] tabular-nums shrink-0">
                      <Coins className="w-4 h-4 text-[#e5a31d]" />
                      {POWERUP_COSTS.shuffle}
                    </div>
                  </button>
                </div>
              </div>

              {/* Unlockable Buddies grid */}
              <div>
                <h3 className="text-sm font-semibold text-[#6b5948] mb-2">
                  Orchard Friends (earn coins by playing!)
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {BUDDIES.map((buddy) => {
                    const owned = progress.unlockedBuddies.includes(buddy.id);
                    const equipped = progress.activeBuddy === buddy.id;
                    const canAfford = progress.coins >= buddy.cost;

                    return (
                      <div
                        key={buddy.id}
                        className={`p-3 rounded-2xl border flex flex-col items-center text-center gap-2 transition-all ${
                          equipped
                            ? 'bg-[#e9f5ee] border-[#2a8754] shadow-sm'
                            : 'bg-[#f8f3e9] border-[#dfd2b8]'
                        }`}
                      >
                        <div
                          className="w-16 h-16 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: buddy.bg }}
                        >
                          <BuddyIcon id={buddy.id} className="w-12 h-12" />
                        </div>
                        <div>
                          <div className="font-bold text-sm text-[#241b14]">
                            {buddy.name}
                          </div>
                          <div className="text-xs text-[#6b5948]">
                            {buddy.tagline}
                          </div>
                        </div>
                        {owned ? (
                          <button
                            type="button"
                            onClick={() => onSelectBuddy(buddy.id)}
                            className={`mt-auto w-full min-h-[38px] rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                              equipped
                                ? 'bg-[#1f5c3f] text-white'
                                : 'bg-[#e7decb] hover:bg-[#dbd0b8] text-[#241b14]'
                            }`}
                          >
                            {equipped ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                Active
                              </>
                            ) : (
                              'Pick Friend'
                            )}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onBuyBuddy(buddy.id)}
                            className="mt-auto w-full min-h-[38px] rounded-xl bg-[#d99710] hover:bg-[#be8209] disabled:opacity-45 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed tabular-nums"
                          >
                            <Coins className="w-3.5 h-3.5" />
                            <span>{buddy.cost}</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-2.5">
              {ACHIEVEMENTS.map((ach) => {
                const current = getMetricValue(ach.metric);
                const done = progress.unlockedAchievements.includes(ach.id);
                const pct = Math.min(100, Math.round((current / ach.target) * 100));

                return (
                  <div
                    key={ach.id}
                    className={`p-3.5 rounded-2xl border flex items-center gap-3.5 ${
                      done
                        ? 'bg-[#fff6d6] border-[#e2be55]'
                        : 'bg-[#f6efe0] border-[#dfd2b8]'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                        done
                          ? 'bg-[#e5a31d] text-white'
                          : 'bg-[#e7decb] text-[#7a6857]'
                      }`}
                    >
                      <Trophy className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#241b14] truncate">
                          {ach.title}
                        </span>
                        <span className="text-xs font-bold text-[#8f5e00] tabular-nums shrink-0">
                          {done ? 'Earned' : `+${ach.coinBonus} coins`}
                        </span>
                      </div>
                      <p className="text-xs text-[#6b5948] mt-0.5">
                        {ach.description}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="h-2 flex-1 rounded-full bg-[#dfd4bf] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              done ? 'bg-[#e5a31d]' : 'bg-[#2a8754]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-[#5c4b3b] tabular-nums shrink-0">
                          {Math.min(current, ach.target)}/{ach.target}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
