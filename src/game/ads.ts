import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  AdmobConsentStatus,
  BannerAdPosition,
  BannerAdSize,
  MaxAdContentRating,
  RewardAdPluginEvents,
} from '@capacitor-community/admob';

// Google's official public Android test ad unit IDs (safe for development & testing).
// Never use real ad units while testing to protect your AdMob account.
const TEST_BANNER_ID = 'ca-app-pub-3940256099942544/6300978111';
const TEST_INTERSTITIAL_ID = 'ca-app-pub-3940256099942544/1033173712';
const TEST_REWARDED_ID = 'ca-app-pub-3940256099942544/5224354917';

const env = import.meta.env as Record<string, string | undefined>;

const IS_TESTING = env.VITE_ADMOB_TESTING !== 'false';
const IS_CHILD_SAFE = env.VITE_ADMOB_CHILD_SAFE !== 'false';

const BANNER_ID =
  !IS_TESTING && env.VITE_ADMOB_BANNER_ID
    ? env.VITE_ADMOB_BANNER_ID
    : TEST_BANNER_ID;

const INTERSTITIAL_ID =
  !IS_TESTING && env.VITE_ADMOB_INTERSTITIAL_ID
    ? env.VITE_ADMOB_INTERSTITIAL_ID
    : TEST_INTERSTITIAL_ID;

const REWARDED_ID =
  !IS_TESTING && env.VITE_ADMOB_REWARDED_ID
    ? env.VITE_ADMOB_REWARDED_ID
    : TEST_REWARDED_ID;

let initialized = false;
let bannerVisible = false;
let roundsSinceInterstitial = 0;

// Show at most 1 interstitial every 3 completed rounds/levels so players never feel spammed.
const INTERSTITIAL_INTERVAL = 3;

export function isNativeAdsAvailable(): boolean {
  return Capacitor.isNativePlatform();
}

export function isChildSafeMode(): boolean {
  return IS_CHILD_SAFE;
}

export function isTestAdsMode(): boolean {
  return IS_TESTING;
}

export async function initializeAds(): Promise<void> {
  if (initialized || !isNativeAdsAvailable()) return;

  try {
    await AdMob.initialize({
      initializeForTesting: IS_TESTING,
      tagForChildDirectedTreatment: IS_CHILD_SAFE,
      tagForUnderAgeOfConsent: IS_CHILD_SAFE,
      maxAdContentRating: MaxAdContentRating.General,
    });

    // Handle Google UMP GDPR consent form safely on EEA/UK devices.
    try {
      const consentInfo = await AdMob.requestConsentInfo();
      if (
        consentInfo.isConsentFormAvailable &&
        consentInfo.status === AdmobConsentStatus.REQUIRED
      ) {
        await AdMob.showConsentForm();
      }
    } catch {
      // Non-fatal: continue with non-personalized ads if consent check fails offline.
    }

    initialized = true;
    await Promise.allSettled([
      preloadRewardedAd(),
      preloadInterstitialAd(),
    ]);
  } catch {
    // Keep game completely playable if ads fail to initialize (e.g. offline mode).
  }
}

export async function showBottomBanner(): Promise<boolean> {
  if (!isNativeAdsAvailable() || bannerVisible) return false;
  if (!initialized) await initializeAds();

  try {
    await AdMob.showBanner({
      adId: BANNER_ID,
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
      isTesting: IS_TESTING,
      npa: IS_CHILD_SAFE,
    });
    bannerVisible = true;
    return true;
  } catch {
    return false;
  }
}

export async function hideBottomBanner(): Promise<void> {
  if (!isNativeAdsAvailable() || !bannerVisible) return;
  try {
    await AdMob.removeBanner();
    bannerVisible = false;
  } catch {
    // Ignore errors when hiding an unmounted banner.
  }
}

export async function preloadInterstitialAd(): Promise<void> {
  if (!isNativeAdsAvailable()) return;
  try {
    await AdMob.prepareInterstitial({
      adId: INTERSTITIAL_ID,
      isTesting: IS_TESTING,
      npa: IS_CHILD_SAFE,
      immersiveMode: true,
    });
  } catch {
    // Ignore offline preload errors.
  }
}

/**
 * Gently shows a full-screen interstitial only after every 3 completed rounds/levels.
 * Never interrupts active gameplay or the very first round.
 */
export async function maybeShowInterstitial(): Promise<void> {
  roundsSinceInterstitial += 1;
  if (!isNativeAdsAvailable()) return;
  if (roundsSinceInterstitial < INTERSTITIAL_INTERVAL) return;

  roundsSinceInterstitial = 0;
  try {
    if (!initialized) await initializeAds();
    await AdMob.showInterstitial();
  } catch {
    // Never block the user from playing the next round.
  } finally {
    preloadInterstitialAd().catch(() => {});
  }
}

export async function preloadRewardedAd(): Promise<void> {
  if (!isNativeAdsAvailable()) return;
  try {
    await AdMob.prepareRewardVideoAd({
      adId: REWARDED_ID,
      isTesting: IS_TESTING,
      npa: IS_CHILD_SAFE,
      immersiveMode: true,
    });
  } catch {
    // Ignore offline preload errors.
  }
}

/**
 * Shows a native AdMob rewarded video ad and resolves `true` ONLY when the player
 * earns the reward. On non-native web preview, returns `'PREVIEW'` so the UI can
 * present a clear test preview modal.
 */
export async function showNativeRewardedAd(): Promise<'REWARDED' | 'DISMISSED' | 'UNAVAILABLE' | 'PREVIEW'> {
  if (!isNativeAdsAvailable()) {
    return 'PREVIEW';
  }

  try {
    if (!initialized) await initializeAds();
    await AdMob.prepareRewardVideoAd({
      adId: REWARDED_ID,
      isTesting: IS_TESTING,
      npa: IS_CHILD_SAFE,
      immersiveMode: true,
    });

    return await new Promise<'REWARDED' | 'DISMISSED' | 'UNAVAILABLE'>(
      async (resolve) => {
        let earned = false;
        let settled = false;

        const finish = (result: 'REWARDED' | 'DISMISSED' | 'UNAVAILABLE') => {
          if (settled) return;
          settled = true;
          removeListeners();
          preloadRewardedAd().catch(() => {});
          resolve(result);
        };

        const rewardHandle = await AdMob.addListener(
          RewardAdPluginEvents.Rewarded,
          () => {
            earned = true;
          },
        );

        const dismissHandle = await AdMob.addListener(
          RewardAdPluginEvents.Dismissed,
          () => {
            finish(earned ? 'REWARDED' : 'DISMISSED');
          },
        );

        const failHandle = await AdMob.addListener(
          RewardAdPluginEvents.FailedToShow,
          () => {
            finish('UNAVAILABLE');
          },
        );

        const removeListeners = () => {
          rewardHandle.remove().catch(() => {});
          dismissHandle.remove().catch(() => {});
          failHandle.remove().catch(() => {});
        };

        try {
          await AdMob.showRewardVideoAd();
        } catch {
          finish('UNAVAILABLE');
        }
      },
    );
  } catch {
    return 'UNAVAILABLE';
  }
}
