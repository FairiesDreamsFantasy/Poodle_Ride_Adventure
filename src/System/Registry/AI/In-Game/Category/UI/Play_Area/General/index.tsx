/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Registry/AI/In-Game/Category/UI/Play_Area/General/index.tsx
 * 
 * Master Registry Definitions for Play Area UI Subsystems.
 * Encapsulates declarative layout hierarchy, viewport specifications,
 * z-index layering rules, and lifecycle overlay invariants.
 */

export interface PlayAreaLayerDefinition {
  name: string;
  zIndex: number;
  description: string;
  rendersAboveCanvas: boolean;
}

export interface PlayAreaRegistryDefinition {
  subsystem: 'UI_Play_Area';
  viewport: {
    baseWidth: number;
    baseHeight: number;
    aspectRatio: string;
    hudStrictlyAboveCanvas: boolean;
  };
  layers: PlayAreaLayerDefinition[];
  overlayPriorities: string[];
  audioIsolation: {
    speechLocale: string;
    muteOnLanding: boolean;
    muteOnAds: boolean;
  };
}

export const PlayAreaRegistryConfig: PlayAreaRegistryDefinition = {
  subsystem: 'UI_Play_Area',
  viewport: {
    baseWidth: 800,
    baseHeight: 600,
    aspectRatio: '4:3',
    hudStrictlyAboveCanvas: true, // v0.9.9.7 Scientific Preservation Invariant
  },
  layers: [
    { name: 'Canvas_World', zIndex: 1, description: '2D/3D World graphical rendering surface', rendersAboveCanvas: false },
    { name: 'HUD_Layer', zIndex: 10, description: 'Head-Up Display positioned strictly above the canvas', rendersAboveCanvas: true },
    { name: 'Storybook_Modal', zIndex: 20, description: 'Story Book interactive course reader', rendersAboveCanvas: true },
    { name: 'Menu_Selection_Modal', zIndex: 30, description: 'Companion and animal selection menu', rendersAboveCanvas: true },
    { name: 'Inventory_Modal', zIndex: 40, description: 'Inventory and item inspection view', rendersAboveCanvas: true },
    { name: 'Keyboard_Help_Modal', zIndex: 50, description: 'Keyboard commands and shortcut modal', rendersAboveCanvas: true },
    { name: 'Lifecycle_Screens', zIndex: 60, description: 'Landing Page, Thanks For Playing, Final Score', rendersAboveCanvas: true },
    { name: 'Screen_Reader_TTS', zIndex: 100, description: 'Accessibility screen reader and acoustic announcements', rendersAboveCanvas: true },
  ],
  overlayPriorities: [
    'LandingPage',
    'InterstitialAd',
    'FinalScore',
    'ThanksForPlaying',
    'PauseMenu',
    'Storybook',
    'PoodleSelection',
    'Inventory',
    'KeyboardModal',
  ],
  audioIsolation: {
    speechLocale: 'EN_US',
    muteOnLanding: true,
    muteOnAds: true,
  },
};

export interface PlayAreaModuleCatalogEntry {
  id: string;
  bookPath: string;
  exports: string[];
  purpose: string;
}

export const PlayAreaModuleCatalog: PlayAreaModuleCatalogEntry[] = [
  {
    id: 'General',
    bookPath: 'src/System/AI/In-Game/Category/UI/Play_Area/General/index.tsx',
    exports: ['evaluatePlayAreaActivity', 'clampPlayAreaCoordinates', 'handlePlayAreaLifecycleAnnouncement'],
    purpose: 'Play Area lifecycle overlay gating and viewport clamping'
  },
  {
    id: 'Actions',
    bookPath: 'src/System/AI/In-Game/Category/UI/Play_Area/Actions/',
    exports: ['executePoodleJump', 'executePoodleRotate'],
    purpose: 'Standing/running jump maneuvers, elevator button triggers, and 4/8/360 rotation'
  },
  {
    id: 'Movement',
    bookPath: 'src/System/AI/In-Game/Category/UI/Play_Area/Movement/MovementLoop.ts',
    exports: ['runPlayAreaMovementTick', 'runStandardMovementFrame', 'runPreciseMovementFrame'],
    purpose: 'Continuous 60Hz precise & standard movement loops, ramp step audio, and transition sync'
  },
  {
    id: 'Input',
    bookPath: 'src/System/AI/In-Game/Category/UI/Play_Area/Input/',
    exports: ['attachGameKeyboardListeners', 'evaluateOrientationAndStrafing'],
    purpose: 'Keyboard routing with UI focus isolation and automated compass predictor'
  },
  {
    id: 'Toys',
    bookPath: 'src/System/AI/In-Game/Category/UI/Play_Area/Toys/ToyManager.ts',
    exports: [
      'evaluateStoryBookProximity',
      'syncToyAndBookAnnouncements',
      'syncStoryBookPoodleAutoSwitch',
      'executeToyRideChoice',
      'executeToyInput'
    ],
    purpose: 'Story Book pedestal/rocker proximity, reading controls, and Dymond course auto-switch'
  },
  {
    id: 'Lifecycle',
    bookPath: 'src/System/AI/In-Game/Category/UI/Play_Area/Lifecycle/SessionEffects.ts',
    exports: ['startPlayAreaSession', 'syncCoinsForArea', 'pollObstacleProximityBeep', 'scheduleAutomationSequenceStep'],
    purpose: 'Session bootstrap, area coin seeding, obstacle proximity beeps, and automation sequence'
  },
  {
    id: 'CanvasRenderer',
    bookPath: 'src/System/AI/In-Game/Category/Visuals/Canvas/CanvasRenderer.ts',
    exports: ['renderCanvasFrame'],
    purpose: 'Hardware-aware DPR/FPS canvas pipeline and character/environment dispatch'
  }
];
