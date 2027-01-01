/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/UI/Ads/Policy/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * Smart Interstitial Ad Policy & Theme Resolution Engine.
 *
 * Centralizes all interstitial advertisement placement rules under
 * System/AI/In-Game/Category/ so UI and movement controllers stay
 * hardcode-free, declarative, and easy to extend:
 *
 * 1. Pre-Gameplay: Plays right after "Ride Now" (and on game restart) before
 *    entering the play area, preserving the InterstitialAd design & Skip Ad button.
 * 2. Main Game (North of Selector House -> Wanda's Warp House & Main Game levels):
 *    Plays strictly BETWEEN LEVELS (never between courses, segments, or intra-level rooms).
 * 3. Arena-Based Mode (East of Selector House -> World 1 Levels 1-20):
 *    NEVER plays interstitial ads (follows the Opossum Ride Adventure model).
 * 4. AI-Generated Arenas & Levels (West Gate 2 of Selector House -> Gemini worlds):
 *    Plays a dynamically themed interstitial ad strictly AFTER EVERY 8 COMPLETED LEVELS
 *    (Levels 8 -> 9, 16 -> 17, 24 -> 25, ...), matching the active AI-Generated arena theme.
 */

import { getWorld1BlueprintByArea } from '@/src/World/1/Progression';
import { SmartArenaConfig } from '@/src/System/AI/External/Gemini/Smart_Arenas/Types';
import { SmartArenaRamDisk } from '@/src/System/AI/External/Gemini/Smart_Arenas/RamDisk';
import { DynamicAIGeneratedAdTheme } from '@/src/System/Theme/Interstitial_Ad_Specific';
import { isInterstitialAdExemptDistro } from '@/src/System/Utilities/offlineDistro';

export const AI_GENERATED_LEVEL_AD_INTERVAL = 8;

export type InterstitialLevelTheme = 'Level0' | 'Level1' | 'AIGeneratedDynamic' | 'Default';

export type PreGameplayAdTrigger = 'RIDE_NOW' | 'RESTART';

export interface InterstitialAdDecision {
  shouldShowAd: boolean;
  levelTheme: InterstitialLevelTheme;
  targetAdLevel: number;
  dynamicArenaTheme?: DynamicAIGeneratedAdTheme;
  reason:
    | 'PRE_GAMEPLAY_RIDE_NOW'
    | 'PRE_GAMEPLAY_RESTART'
    | 'MAIN_GAME_BETWEEN_LEVELS'
    | 'AI_GENERATED_8_LEVEL_CADENCE'
    | 'AI_GENERATED_CADENCE_DEFERRED'
    | 'ARENA_BASED_MODE_EXEMPT'
    | 'AI_GENERATED_MODE_EXEMPT'
    | 'COURSE_TRANSITION_EXEMPT'
    | 'INTRA_LEVEL_TRANSITION_EXEMPT'
    | 'STAGING_PORTAL_ENTRY_EXEMPT'
    | 'OFFLINE_DISTRO_EXEMPT';
}

export interface InterstitialTransitionContext {
  fromArea: string;
  toArea: string;
  gameMode?: 'official-start' | 'main-game' | 'arena-based' | 'ai-generated';
  isLevelComplete?: boolean;
  isCourseTransition?: boolean;
  fromLevelNumber?: number;
  toLevelNumber?: number;
  isAIGeneratedLevelAdvance?: boolean;
  aiGeneratedCompletedLevels?: number;
  activeAIArena?: SmartArenaConfig | null;
}

interface MainGameLevelRule {
  levelIndex: number;
  theme: InterstitialLevelTheme;
  exactAreas?: readonly string[];
  prefixes?: readonly string[];
}

/**
 * Declarative Main Game Level Registry (single source of truth for level breaks).
 * Moving between areas in the SAME levelIndex is intra-level (no ad).
 * Moving from one levelIndex to a DIFFERENT levelIndex in Main Game triggers an interstitial ad.
 */
export const MAIN_GAME_LEVEL_REGISTRY: readonly MainGameLevelRule[] = [
  {
    levelIndex: 0,
    theme: 'Level0',
    exactAreas: [
      'Foyer',
      'FoyerWest1',
      'FoyerWest2',
      'FoyerEast1',
      'FoyerEast2',
      'Garden',
      'FrontPorch',
      'BackPorch',
      'Sidewalk',
      'Street',
      'Cellar',
      'CellarRamp',
      'BoilerRoom',
      'Kitchen',
      'DishWasherArea',
      'MeditationHall',
      'MeditationHallWest',
      'MeditationHallEast',
      'MeditationHallLibrary',
      'AnimalRideMeditationRoom',
      'RuggedPlayField',
      'RuggedPlayFieldWest1',
      'RuggedPlayFieldWest2',
      'RuggedPlayFieldEast1',
      'RuggedPlayFieldEast2',
      'TheGrandPlayground',
      'GrandPlaygroundPlaceholder1',
      'GrandPlaygroundPlaceholder2',
      'SimulatedGardenArea',
      'GrandBallroom',
      'GrandDiningRoom',
      'GrandDiningRoomExtra',
      'GrandDiningRoomEast',
      'RecyclingRoom',
      'LobbyStairwayAndRamps',
      'SouthwestMezzanineStairwayAndRamps',
      'CommunalStore',
      'EastGrandArcade',
      'WestGrandArcade',
      'GrandArcadeExtension',
      'EastCommunalSpace',
      'WestCommunalSpace',
      'VendingMachineRoomEast',
      'VendingMachineRoomWest',
      'TheGrandGym',
      'NarrowDressageGym',
      'EmployeesLivingQuarters',
      'RastaManor2ndFloor',
      'RastaManor3rdFloor',
      'ManorTransitionPlaceholder',
      'WestManorPath',
      'EastManorPath',
      'Adventure_Garden',
      'SelectorHouse',
      'Selector_House',
      'PortalTunnel',
    ],
    prefixes: ['AdventureHouse', 'Mini'],
  },
  {
    levelIndex: 1,
    theme: 'Level1',
    exactAreas: [
      'WandaPlatform',
      'WandasWarpHouse',
      'WandaWestFarmHallway',
      'WandaWestBarnWarpHouse',
      'WandaEastBrickHallway',
      'WandaEastSquareHouse',
    ],
  },
  {
    levelIndex: 2,
    theme: 'Level0',
    exactAreas: ['Soca_Path'],
  },
  {
    levelIndex: 3,
    theme: 'Default',
    exactAreas: [
      'AllisonsDecisionZone',
      'ElevatedPath',
      'Barn',
      'Barn2ndFloor',
      'WesternWarpRoom',
      'GardenSpecificWarpRoom',
      'SoutheastCoastWarpRoom',
      'SoutheastWarpRoom',
      'FuturisticFrenzy',
      'BabylonIsFinallyFallen',
      'WesternTarsisEffect',
      'PablotsFarm',
      'PablotsPonyField',
    ],
    prefixes: ['Allisons'],
  },
  {
    levelIndex: 7,
    theme: 'Default',
    exactAreas: ['MariasWarpCastle'],
  },
];

/**
 * Declarative Main Game Course / Decision / Segment areas.
 * Transitions involving these courses NEVER trigger interstitial ads
 * ("Ads go between levels, not courses").
 */
const COURSE_AREA_PREFIXES: readonly string[] = [
  'PixelGardenGallop',
  'PoodleRideStoryBook',
  'PinkHouse',
  'PrincessTrinikas',
];

const COURSE_EXACT_AREAS: ReadonlySet<string> = new Set([
  'AdventurePath',
  'HedgePath',
  'RastafariCave',
  'Overpass',
  'Suburb',
  'OpenTrench',
]);

export class InterstitialAdPolicyEngine {
  /**
   * Returns true if the given area belongs to the Opossum-Ride-style Arena-Based Mode
   * (World 1 Levels 1-20 entered via Selector House East Gate).
   */
  public static isArenaBasedArea(areaId?: string): boolean {
    if (!areaId) return false;
    if (areaId === 'Do_You_Remember_This' || areaId.startsWith('World_1_Level_')) {
      return true;
    }
    return Boolean(getWorld1BlueprintByArea(areaId));
  }

  /**
   * Returns true if the given area is an AI-Generated sector.
   */
  public static isAIGeneratedArea(areaId?: string): boolean {
    if (!areaId) return false;
    return areaId === 'AIGeneratedLevel' || areaId.startsWith('ai_gen_');
  }

  /**
   * Returns true if the given area is a Main Game course, break zone, or course decision zone
   * (exempt from between-level ads).
   */
  public static isCourseArea(areaId?: string): boolean {
    if (!areaId) return false;
    if (COURSE_EXACT_AREAS.has(areaId)) return true;
    return COURSE_AREA_PREFIXES.some((prefix) => areaId.startsWith(prefix));
  }

  /**
   * Resolves the Main Game level rule for a given area ID, or null if it is not a Main Game level area.
   */
  public static resolveMainGameLevelRule(areaId?: string): MainGameLevelRule | null {
    if (!areaId) return null;
    for (const rule of MAIN_GAME_LEVEL_REGISTRY) {
      if (rule.exactAreas?.includes(areaId)) return rule;
      if (rule.prefixes?.some((prefix) => areaId.startsWith(prefix))) return rule;
    }
    return null;
  }

  /**
   * Builds a dynamic interstitial ad theme snapshot calibrated directly to the active
   * AI-Generated arena (palette, gentle glow, configuration profile, and world landmarks).
   */
  public static buildDynamicAIGeneratedTheme(
    arena?: SmartArenaConfig | null,
    completedLevels: number = AI_GENERATED_LEVEL_AD_INTERVAL,
    nextLevelNumber?: number
  ): DynamicAIGeneratedAdTheme {
    const resolvedArena = arena || SmartArenaRamDisk.getActiveArena();
    const primarySector = resolvedArena?.sectors?.[0];
    const hasRiver = Boolean(
      resolvedArena?.sectors?.some((s) => s.hasFlowingRiverBelowPath)
    );
    const hasFlowers = Boolean(
      resolvedArena?.sectors?.some((s) => s.hasLargeFlowers)
    );
    const hasPlants = Boolean(
      resolvedArena?.sectors?.some((s) => s.hasSeriesOfPlants)
    );
    const hasCarvings = Boolean(
      resolvedArena?.sectors?.some((s) => s.hasMeaningfulCarvings)
    );
    const isTunnel = Boolean(
      resolvedArena?.sectors?.some((s) => s.isTunnelLike)
    );

    return {
      arenaId: resolvedArena?.id ?? Math.max(1, completedLevels + 1),
      arenaName: resolvedArena?.name || 'AI-Generated Sanctuary',
      arenaTheme:
        resolvedArena?.theme ||
        primarySector?.theme ||
        'Real-world-inspired fantasy sanctuary',
      completedLevels,
      nextLevelNumber: nextLevelNumber ?? completedLevels + 1,
      configurationProfile:
        resolvedArena?.configurationProfile ||
        primarySector?.configurationProfile ||
        primarySector?.movementMode ||
        'Dual-Hybrid',
      realWorldInspiration:
        resolvedArena?.realWorldInspiration || primarySector?.realWorldInspiration,
      skyColor: primarySector?.visuals?.skyColor || '#134E4A',
      horizonColor: primarySector?.visuals?.horizonColor || '#6EE7B7',
      gentleGlowColor:
        resolvedArena?.gentleGlowColor ||
        primarySector?.gentleGlowColor ||
        primarySector?.visuals?.gentleGlowColor ||
        '#A7F3D0',
      hasFlowingRiverBelowPath: hasRiver,
      hasLargeFlowers: hasFlowers,
      hasSeriesOfPlants: hasPlants,
      hasMeaningfulCarvings: hasCarvings,
      isTunnelLike: isTunnel,
      scenery: primarySector?.visuals?.scenery ? [...primarySector.visuals.scenery] : [],
    };
  }

  /**
   * Resolves the visual decoration theme for the InterstitialAd component.
   */
  public static resolveThemeForArea(
    targetArea?: string,
    pendingType?: string
  ): InterstitialLevelTheme {
    if (pendingType === 'START_GAME') {
      return 'Level0';
    }
    if (this.isAIGeneratedArea(targetArea)) {
      return 'AIGeneratedDynamic';
    }
    const rule = this.resolveMainGameLevelRule(targetArea);
    if (rule) {
      return rule.theme;
    }
    if (targetArea?.startsWith('PinkHouse')) {
      return 'Level1';
    }
    return 'Default';
  }

  /**
   * Evaluates pre-gameplay interstitial display (right after "Ride Now" or on restart).
   * Offline distros never include or display interstitial ads.
   */
  public static evaluatePreGameplay(trigger: PreGameplayAdTrigger): InterstitialAdDecision {
    if (isInterstitialAdExemptDistro()) {
      return {
        shouldShowAd: false,
        levelTheme: 'Default',
        targetAdLevel: 0,
        reason: 'OFFLINE_DISTRO_EXEMPT',
      };
    }

    return {
      shouldShowAd: true,
      levelTheme: 'Level0',
      targetAdLevel: 0,
      reason: trigger === 'RIDE_NOW' ? 'PRE_GAMEPLAY_RIDE_NOW' : 'PRE_GAMEPLAY_RESTART',
    };
  }

  /**
   * Evaluates whether an area/level transition should display a between-level interstitial ad.
   *
   * Rules:
   * - Offline distros: NEVER include or display interstitial ads.
   * - Arena-based game mode (East of Selector House): NEVER show ads.
   * - Course / segment / break transitions: NEVER show ads.
   * - Intra-level room transitions (same Main Game level): NEVER show ads.
   * - Main Game level-to-level transitions (e.g., PortalTunnel -> WandaPlatform [Level 0 -> Level 1],
   *   Soca_Path -> AllisonsPorch [Level 2 -> Level 3], MariasWarpCastle -> Allisons [Level 7 -> Level 3],
   *   or explicit Main Game level completion): SHOW between-level interstitial ad.
   */
  public static evaluateAreaTransition(ctx: InterstitialTransitionContext): InterstitialAdDecision {
    if (isInterstitialAdExemptDistro()) {
      return {
        shouldShowAd: false,
        levelTheme: 'Default',
        targetAdLevel: 0,
        reason: 'OFFLINE_DISTRO_EXEMPT',
      };
    }

    const {
      fromArea,
      toArea,
      gameMode,
      isLevelComplete,
      isCourseTransition,
      fromLevelNumber,
      toLevelNumber,
      isAIGeneratedLevelAdvance,
      aiGeneratedCompletedLevels,
      activeAIArena,
    } = ctx;

    // 1. Arena-Based Mode (East of Selector House -> Opossum Ride Adventure model): strictly NO ads.
    if (
      gameMode === 'arena-based' ||
      this.isArenaBasedArea(fromArea) ||
      this.isArenaBasedArea(toArea)
    ) {
      return {
        shouldShowAd: false,
        levelTheme: 'Default',
        targetAdLevel: 0,
        reason: 'ARENA_BASED_MODE_EXEMPT',
      };
    }

    // 2. AI-Generated mode arenas & levels: calibrated 8-level cadence with dynamic arena theme.
    if (
      gameMode === 'ai-generated' ||
      this.isAIGeneratedArea(fromArea) ||
      this.isAIGeneratedArea(toArea)
    ) {
      const completed = Math.max(0, Math.floor(aiGeneratedCompletedLevels ?? 0));
      const isEightLevelMilestone =
        Boolean(isAIGeneratedLevelAdvance) &&
        completed > 0 &&
        completed % AI_GENERATED_LEVEL_AD_INTERVAL === 0;

      if (isEightLevelMilestone) {
        const nextLevel = toLevelNumber ?? completed + 1;
        return {
          shouldShowAd: true,
          levelTheme: 'AIGeneratedDynamic',
          targetAdLevel: nextLevel,
          dynamicArenaTheme: this.buildDynamicAIGeneratedTheme(
            activeAIArena,
            completed,
            nextLevel
          ),
          reason: 'AI_GENERATED_8_LEVEL_CADENCE',
        };
      }

      return {
        shouldShowAd: false,
        levelTheme: 'AIGeneratedDynamic',
        targetAdLevel: toLevelNumber ?? completed,
        reason: isAIGeneratedLevelAdvance
          ? 'AI_GENERATED_CADENCE_DEFERRED'
          : 'AI_GENERATED_MODE_EXEMPT',
      };
    }

    // 3. Main Game courses / segments / decision zones: ads go between levels, NEVER between courses.
    if (isCourseTransition || this.isCourseArea(fromArea) || this.isCourseArea(toArea)) {
      return {
        shouldShowAd: false,
        levelTheme: this.resolveThemeForArea(toArea),
        targetAdLevel: 0,
        reason: 'COURSE_TRANSITION_EXEMPT',
      };
    }

    // 4. Same area: never show ad.
    if (fromArea === toArea) {
      return {
        shouldShowAd: false,
        levelTheme: this.resolveThemeForArea(toArea),
        targetAdLevel: 0,
        reason: 'INTRA_LEVEL_TRANSITION_EXEMPT',
      };
    }

    // 5. Selector House -> PortalTunnel is the staging tunnel approach before Wanda's Warp House Level 1;
    //    the actual Level 0 -> Level 1 break happens when ascending PortalTunnel -> WandaPlatform.
    if (toArea === 'PortalTunnel') {
      return {
        shouldShowAd: false,
        levelTheme: 'Level0',
        targetAdLevel: 0,
        reason: 'STAGING_PORTAL_ENTRY_EXEMPT',
      };
    }

    // 6. Compare Main Game Level Registry tiers.
    const fromRule = this.resolveMainGameLevelRule(fromArea);
    const toRule = this.resolveMainGameLevelRule(toArea);

    if (fromRule && toRule && fromRule.levelIndex !== toRule.levelIndex) {
      return {
        shouldShowAd: true,
        levelTheme: toRule.theme,
        targetAdLevel: toRule.levelIndex,
        reason: 'MAIN_GAME_BETWEEN_LEVELS',
      };
    }

    // 7. Explicit Main Game numeric level progression or level completion flag.
    const hasNumericLevelStep =
      typeof fromLevelNumber === 'number' &&
      typeof toLevelNumber === 'number' &&
      fromLevelNumber !== toLevelNumber;

    if (isLevelComplete || hasNumericLevelStep) {
      const resolvedLevel = toRule?.levelIndex ?? toLevelNumber ?? 1;
      return {
        shouldShowAd: true,
        levelTheme: this.resolveThemeForArea(toArea),
        targetAdLevel: resolvedLevel,
        reason: 'MAIN_GAME_BETWEEN_LEVELS',
      };
    }

    return {
      shouldShowAd: false,
      levelTheme: this.resolveThemeForArea(toArea),
      targetAdLevel: toRule?.levelIndex ?? 0,
      reason: 'INTRA_LEVEL_TRANSITION_EXEMPT',
    };
  }
}
