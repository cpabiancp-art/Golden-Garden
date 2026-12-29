import { X } from 'lucide-react';

interface PrivacyPolicyModalProps {
  onClose: () => void;
}

export function PrivacyPolicyModal({ onClose }: PrivacyPolicyModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#24160a]/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-title"
    >
      <div className="paper-panel w-full max-w-[540px] max-h-[82dvh] rounded-[24px] p-6 sm:p-7 flex flex-col border border-[#dfd2b8] animate-pop-in">
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#e1d6c1]">
          <h2
            id="privacy-title"
            className="font-display text-2xl font-bold text-[#241b14]"
          >
            Privacy Policy
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close privacy policy"
            className="min-w-[40px] min-h-[40px] rounded-xl hover:bg-[#e9dfcc] flex items-center justify-center text-[#5c4b3b] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 overflow-y-auto pr-1 space-y-4 text-sm text-[#4a3b2e] leading-relaxed select-text">
          <p className="text-xs text-[#6b5948]">
            Effective date: December 29, 2026 · Golden Orchard
          </p>

          <section>
            <h3 className="font-semibold text-[#241b14] mb-1">
              1. Information We Store Locally
            </h3>
            <p>
              Golden Orchard saves your best score, unlocked level, total cleared
              lines, and sound preference locally on your device using standard
              browser/app storage. We do not create user accounts or ask for your
              name, address, or phone number.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-[#241b14] mb-1">
              2. Advertising (Google AdMob)
            </h3>
            <p>
              The Android app displays ads served by Google AdMob (including
              optional rewarded video ads, rare full-screen ads between rounds,
              and a bottom banner). Google AdMob may process device identifiers
              and basic diagnostic data to deliver and measure ads in accordance
              with Google&apos;s Privacy Policy. Where required by law (such as
              in the EEA/UK) or when child-safe mode is enabled, only
              non-personalized, general-audience ads are requested.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-[#241b14] mb-1">
              3. Children&apos;s Privacy
            </h3>
            <p>
              Golden Orchard does not knowingly collect personal information from
              children. Advertising requests are configured with a maximum
              content rating of General (G) to stay appropriate for families.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-[#241b14] mb-1">
              4. Your Choices
            </h3>
            <p>
              You can clear saved progress at any time by clearing the app&apos;s
              storage in your device settings. You may also reset or limit your
              advertising ID inside Android Settings → Privacy → Ads.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-[#241b14] mb-1">
              5. Contact
            </h3>
            <p>
              For privacy questions, update this line with your public support
              email before publishing to Google Play.
            </p>
          </section>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 min-h-[48px] w-full rounded-xl bg-[#1f5c3f] hover:bg-[#174931] text-white font-semibold cursor-pointer"
        >
          Close
        </button>
      </div>
    </div>
  );
}
