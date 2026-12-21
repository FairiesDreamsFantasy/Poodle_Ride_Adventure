/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { InterstitialAd } from '@/src/System/AI/In-Game/Category/UI/Ads/Interstitial';
import { AdBlockerDetected } from '@/src/System/AI/In-Game/Category/UI/Ads/Interstitial/Ad_Blocker_Detected';
import {
  InterstitialAdPolicyEngine,
  MAIN_GAME_LEVEL_REGISTRY,
  type InterstitialAdDecision,
  type InterstitialLevelTheme,
  type InterstitialTransitionContext,
  type PreGameplayAdTrigger,
} from '@/src/System/AI/In-Game/Category/UI/Ads/Policy';

/**
 * System/AI/In-Game/Category/UI/Ads/index.tsx
 * Master Entry Point for In-Game Advertisement UI Pipeline & Smart Policy Engine.
 */

export {
  InterstitialAd,
  AdBlockerDetected,
  InterstitialAdPolicyEngine,
  MAIN_GAME_LEVEL_REGISTRY,
};
export type {
  InterstitialAdDecision,
  InterstitialLevelTheme,
  InterstitialTransitionContext,
  PreGameplayAdTrigger,
};
export default InterstitialAd;
