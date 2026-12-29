import { useEffect, useState } from 'react';
import { PlayCircle, X } from 'lucide-react';

interface AdPreviewModalProps {
  rewardLabel: string;
  onComplete: () => void;
  onCancel: () => void;
}

/**
 * Shown ONLY in non-native web preview when testing rewarded ad buttons.
 * On Android (Capacitor), real Google AdMob rewarded video ads are shown instead.
 */
export function AdPreviewModal({
  rewardLabel,
  onComplete,
  onCancel,
}: AdPreviewModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(3);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [secondsLeft]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1a1008]/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Test rewarded ad preview"
    >
      <div className="paper-panel w-full max-w-[380px] rounded-[24px] p-6 text-center border border-[#dfd2b8] animate-pop-in">
        <div className="flex items-center justify-between text-xs font-medium text-[#6b5948] mb-3">
          <span>AdMob Rewarded Ad Preview</span>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close ad preview"
            className="w-8 h-8 rounded-full hover:bg-[#e9dfcc] flex items-center justify-center text-[#5c4b3b] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="w-full h-36 rounded-2xl bg-[#efe7d7] border border-[#dfd2b8] flex flex-col items-center justify-center gap-2 p-4">
          <PlayCircle className="w-11 h-11 text-[#1f5c3f]" />
          <p className="text-sm font-semibold text-[#241b14]">
            Reward: {rewardLabel}
          </p>
          <p className="text-xs text-[#6b5948]">
            {secondsLeft > 0
              ? `Preview finishes in ${secondsLeft}s...`
              : 'Ready! Claim your reward below.'}
          </p>
        </div>

        <p className="mt-3 text-xs text-[#6b5948] leading-relaxed">
          On Android builds via Capacitor, this slot plays your real Google AdMob
          rewarded video automatically.
        </p>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 min-h-[46px] rounded-xl bg-[#e9dfcc] hover:bg-[#dfd3bc] text-[#241b14] text-sm font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={secondsLeft > 0}
            onClick={onComplete}
            className="flex-1 min-h-[46px] rounded-xl bg-[#1f5c3f] hover:bg-[#174931] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-bold cursor-pointer"
          >
            {secondsLeft > 0 ? `Wait ${secondsLeft}s` : 'Claim Reward'}
          </button>
        </div>
      </div>
    </div>
  );
}
