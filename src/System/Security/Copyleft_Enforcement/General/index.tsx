/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/General/index.tsx
 *
 * GNU GPL v3 Section 6 Anti-Tivoization & Unauthorized DRM Prevention Engine
 * Adopted from Opossum Ride Adventure for Poodle Ride Adventure.
 */

export const OFFICIAL_DRM_FREE_URL =
  'https://arcade.fairiesdreamsfantasy.com/Poodle_Ride_Adventure';

export type CopyleftPlatformType =
  | 'PC_OPEN_BROWSER'
  | 'HOMEBREW_DEVICE'
  | 'CLOSED_PROPRIETARY_DRM_CONSOLE'
  | 'PHYSICAL_OPTICAL_DISC_DRM'
  | 'DIGITAL_DOWNLOAD_DRM'
  | 'NINTENDO_SWITCH_DRM_CARTRIDGE'
  | 'SERVER_SIDE_DRM'
  | 'VHS_TAPE_DRM'
  | 'AUDIO_CASSETTE_DRM'
  | 'UNKNOWN';

export interface CopyleftPlatformCheckResult {
  isCompliant: boolean;
  platformType: CopyleftPlatformType;
  detectedSignature?: string;
  enforcementMessage?: string;
  canRideCraftedPoodles?: boolean;
}

export const COPYLEFT_MESSAGES = {
  // Nintendo Switch Physical Cartridge with DRM
  NINTENDO_SWITCH_DRM_CARTRIDGE:
    `DRM-infected cart ahead! This game appears to be illegally distributed to this closed platform, violating the GPL and software freedom. Strong controlled degradation is active: full-screen pixelated 2-D mode with a bottom-right DRM watermark, generic synthesizers only (Olga-Olivia & Chloe sound systems intact), four replacement characters (Josh, Joseph, Simone, Susan), a shrunk 100 ft x 100 ft Rasta-Manor Foyer leading into path-based arenas (up to Level 26 for poodle riders, Level 13 Game Over for carriage), no Pause/Resume, no Inventory, no Cruise Control, and no Petting/Leaning/Collar Grasp. Please use a homebrew device, DRM-Free media, or visit ${OFFICIAL_DRM_FREE_URL} to play the authentic DRM-Free Poodle Ride Adventure for free. Thank you!!`,

  // Physical Optical Disc with DRM
  PHYSICAL_OPTICAL_DISC_DRM:
    'Warning: This game appears to be compromized by DRM implemented by a disgruntled developer or company. If you somehow got this disc that violates copy left, you should always report a problem with proper professionals available in your area. This is an unauthorized DRM-Enabled copy of this material.',

  // Downloaded Digital Copy with DRM / unauthorized packaging
  DIGITAL_DOWNLOAD_DRM:
    `Unfortunately, you must've got the wrong copy of this game. Please visit ${OFFICIAL_DRM_FREE_URL} to play our game that is 'DRM-Free', or find a home brew network where this game is available. You can always report a problem with this copy.`,

  // Server-Side DRM & Remote Cloud License Wall
  SERVER_SIDE_DRM:
    `Warning: This game appears to be modified to rely on unauthorized server-side DRM or remote cloud license verification by a disgruntled website owner or third party. In accordance with the GNU GPL v3 and our core philosophy, Poodle Ride Adventure is strictly DRM-Free and operates entirely offline and locally without cloud telemetry, accounts, or remote auth walls. Please visit ${OFFICIAL_DRM_FREE_URL} to play the authentic, DRM-Free version.`,

  // VHS-Based Tape Media with DRM
  VHS_TAPE_DRM:
    "Unfortunately, this game can't be loaded, due to use of DRM. Most likely you got an illegal copy of this material. If you somehow purchased this material with no intention, you should always contact your local professionals for help, such as law enforcement in your local area.",

  // Audio-Based Cassette Media with DRM
  AUDIO_CASSETTE_DRM:
    'Unfortunately, you got a non-legitimate copy of this game. If you believed you bought this copy that is not right, and you believed a seller is to blame, contact your local law enforcement for help.',

  // Closed Proprietary Console Wrapper
  CLOSED_CONSOLE_DRM:
    'To play this game, please use a PC, or a home brew device. Thank you!!',
} as const;

export const LEVEL_1_FAIRY_SIGN_CONTENT = {
  heading: 'Playing this game?',
  paragraphs: [
    'Most likely, you got an unauthorized "DRM-Enabled" game that is not worth playing because, this game doesn\'t use DRM. Fairies Dreams & Fantasy encourages you to play our free game via our website. Don\'t worry! Your email, and other information will NOT be used because, we have no registration portals and other mechanisms that require you to have an account to play this game. Playing our free game that is "DRM-Free" provides you premium experience. Also, our ads provide you premium content. We use our own ad server to serve ads... our way!',
    'If you somehow got this game by mistake, and you believe you bought this counterfeit copy, get a hold with your local professionals in your area when reporting counterfeit goods.',
    'Thanks for supporting our work by choosing "DRM-Free" games.',
  ],
  whyNotClosedConsoleHeading:
    "Why we don't distribute this game to this closed-console like this?",
  whyNotClosedConsoleBullets: [
    '"Babylon" wants greed and control.',
    '"Babylon" wants materialism and capitalism.',
    '"Babylon" wants to waste resources.',
    '"Babylon" wants rarity.',
  ],
  oppositionHeading: 'Our opposition to "Babylon":',
  oppositionBullets: [
    "We care about gamers' privacy.",
    'We want our games to have a soul.',
    'We treat our games what we make as works of art.',
    '"Zion" wants livity, inclusion, diversity, Equaty, and other good things.',
    '"Zion" wants us to reduce greed.',
  ],
  officialFreeUrl: OFFICIAL_DRM_FREE_URL,
} as const;

export type DegradedRiderName = 'Josh' | 'Joseph' | 'Simone' | 'Susan';
export type DegradedPoodleName = 'Olga-Olivia' | 'Chloe Joseph Gray-Michaels';
export type DegradedTransportRole = 'POODLE_RIDER' | 'CARRIAGE_PASSENGER';
export type DegradedGenericSynthPreset =
  | 'GENERIC_SQUARE'
  | 'GENERIC_TRIANGLE'
  | 'GENERIC_PULSE';

export interface DegradedReplacementCharacterSpec {
  readonly name: DegradedRiderName;
  readonly gender: 'Male' | 'Female';
  readonly role: DegradedTransportRole;
  readonly maxLevel: 26 | 13;
  readonly attireTheme: 'CHRISTIAN_BABYLONIAN';
  readonly attireDescription: string;
}

export const DEGRADED_REPLACEMENT_CHARACTERS: readonly DegradedReplacementCharacterSpec[] = [
  {
    name: 'Josh',
    gender: 'Male',
    role: 'POODLE_RIDER',
    maxLevel: 26,
    attireTheme: 'CHRISTIAN_BABYLONIAN',
    attireDescription: 'Sunday button-up shirt, dark slacks, and cross pendant',
  },
  {
    name: 'Simone',
    gender: 'Female',
    role: 'POODLE_RIDER',
    maxLevel: 26,
    attireTheme: 'CHRISTIAN_BABYLONIAN',
    attireDescription: 'Modest navy church dress, white collar, and cross pendant',
  },
  {
    name: 'Joseph',
    gender: 'Male',
    role: 'CARRIAGE_PASSENGER',
    maxLevel: 13,
    attireTheme: 'CHRISTIAN_BABYLONIAN',
    attireDescription: 'Formal church blazer, tie, and gold lapel cross (Carriage Rider View only)',
  },
  {
    name: 'Susan',
    gender: 'Female',
    role: 'CARRIAGE_PASSENGER',
    maxLevel: 13,
    attireTheme: 'CHRISTIAN_BABYLONIAN',
    attireDescription: 'Pastel Sunday dress, church hat, and cross brooch (Carriage Rider View only)',
  },
] as const;

export function getDegradedCharacterSpec(
  name: DegradedRiderName
): DegradedReplacementCharacterSpec {
  return (
    DEGRADED_REPLACEMENT_CHARACTERS.find((c) => c.name === name) ??
    DEGRADED_REPLACEMENT_CHARACTERS[0]
  );
}

/**
 * Controlled Degradation Specification for Unauthorized Nintendo Switch DRM Cartridges.
 * Strictly isolated from normal PC/Homebrew Poodle Ride Adventure gameplay.
 */
export const PIRATED_SWITCH_CARTRIDGE_CONFIG = {
  officialFreeUrl: OFFICIAL_DRM_FREE_URL,

  // Bottom-Right Watermark (Switch DRM ONLY — NEVER shown on DRM-Free games)
  showBottomRightWatermark: true,

  // Disabled Functions
  inventoryEnabled: false,
  cruiseControlEnabled: false,
  pettingEnabled: false,
  leaningEnabled: false,
  collarGraspEnabled: false,
  pauseResumeEnabled: false,
  dedicatedHudBarEnabled: false, // Replaced with visual HUD inside canvas; menu sits in former HUD slot
  visualHudOnCanvas: true,
  fullScreenCanvas: true,
  carriagePovAllowed: false, // Rider view locked in carriage (no POV view)

  // Visual & Audio Swaps
  renderMode: 'PIXELATED_2D_ONLY' as const,
  allow3DViews: false,
  synthesizerMode: 'GENERIC_SYNTH_WITH_OLGA_CHLOE_INTACT' as const,
  soundMenuExcludesElegantSynths: true,
  allowedSoundMenuSynths: [
    'GENERIC_SQUARE',
    'GENERIC_TRIANGLE',
    'GENERIC_PULSE',
  ] as readonly DegradedGenericSynthPreset[],

  // 4 Christian-Themed Replacement Characters (ZERO of user's 4 core riders included)
  allowedRiders: ['Josh', 'Joseph', 'Simone', 'Susan'] as readonly DegradedRiderName[],
  poodleRidingCharacters: ['Josh', 'Simone'] as readonly DegradedRiderName[],
  carriageCharacters: ['Joseph', 'Susan'] as readonly DegradedRiderName[],
  allowedPoodles: [
    'Olga-Olivia',
    'Chloe Joseph Gray-Michaels',
  ] as readonly DegradedPoodleName[],
  keepOlgaAndChloeSoundSystemsIntact: true,

  // Shrunk Normal Surface Area (Rasta-Manor Foyer & Other Worlds)
  rastaManorSurfaceFeet: { width: 100, height: 100 } as const,
  otherWorldsSurfaceFeet: { width: 100, height: 100 } as const,
  foyerSpawnFeet: { x: 50, y: 50, facing: 'North' as const },
  foyerFlooring: 'PLAIN_RENTAL_APARTMENT_FLOORING' as const, // No checkered flooring
  foyerHasSkyWalkway: false,
  foyerTheme: 'HARDCODED_CHRISTIAN_BABYLONIAN' as const,
  foyerNorthDoors: {
    color: 'Gray',
    bottomStyle: 'Horizontal lines',
    topStyle: 'Square windows',
    sound: 'GENERIC_STEEL_RUMBLE', // Not crafted sliding doors
    connectsTo: 'LEVEL_1',
  } as const,
  foyerShrunkStandardPoodles: [
    'Abigay Rose Kone',
    'Anninne-Amelia Rose Julisus',
    'Dymond Daisy Qin-Reynolds',
    'Abigail Marigold Kenyatta',
  ] as const,

  // Level Limits & Controls
  maxRiderArenaLevels: 26, // Josh & Simone riding Olga-Olivia or Chloe
  maxCarriageArenaLevels: 13, // Joseph & Susan in carriage -> Game Over
  maxArenaLevels: 13, // Carriage baseline cap
  gameOverAfterMaxLevels: true,
  exploratoryArenaMovementStyle: 'GAME_BOY_POKEMON_CENTERED_4WAY' as const,
  switchControls: {
    dPad: true,
    jumpButton: 'A',
    barkButton: 'B',
  } as const,

  // Level 1 Tall Fairy Messenger carrying the Anti-DRM Sign
  level1Fairy: {
    heightDescription: '6 feet and 12 inches',
    totalHeightInches: 84, // 6 ft + 12 in = 84 in (7 ft)
    outfit: '"Babylon-Free" onesie with purple and yellow horizontal stripes',
    shoes: 'flat white shoes',
    headwear: 'gold tiara with red and green gems embedded',
    earrings: 'pair of pink earrings',
    wings: 'large butterfly wings that are rainbow colored',
    signContent: LEVEL_1_FAIRY_SIGN_CONTENT,
  },
} as const;

/**
 * Hard enforcement copyleft verification logic.
 * Detects closed-source DRM console wrappers, infected optical discs, closed digital wrappers,
 * server-side DRM walls, analog VHS/cassette DRM, and Nintendo Switch DRM cartridges.
 * Explicitly permits standard open web browsers and authorized Homebrew devices.
 */
export function evaluateCopyleftCompliance(): CopyleftPlatformCheckResult {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      isCompliant: true,
      platformType: 'PC_OPEN_BROWSER',
    };
  }

  const userAgent = (navigator.userAgent || '').toLowerCase();
  const win = window as any;
  const href =
    window.location && window.location.href
      ? window.location.href.toLowerCase()
      : '';
  const protocol =
    window.location && window.location.protocol
      ? window.location.protocol.toLowerCase()
      : '';

  // 1. Detection of Physical Optical Discs with unauthorized DRM wrappers / sector locks
  const isOpticalDiscEnvironment =
    protocol === 'file:' &&
    (href.includes('/cdrom') ||
      href.includes('/media/cdrom') ||
      href.includes('/mnt/cdrom') ||
      /^[a-z]:[\\/].*(?:cd|dvd|bluray|disc)/i.test(href) ||
      !!win.__OPTICAL_DISC_SESSION__);

  const hasOpticalDiscDRM =
    isOpticalDiscEnvironment &&
    (!!win.__SECURE_DISC__ ||
      !!win.__SECTOR_VALIDATION__ ||
      !!win.__DISC_ENCRYPTED__ ||
      !!win.__DRM_DONGLE_ACTIVE__ ||
      userAgent.includes('securom') ||
      userAgent.includes('safedisc') ||
      userAgent.includes('starforce'));

  if (hasOpticalDiscDRM) {
    return {
      isCompliant: false,
      platformType: 'PHYSICAL_OPTICAL_DISC_DRM',
      detectedSignature: 'Physical Optical Disc DRM Infection',
      enforcementMessage: COPYLEFT_MESSAGES.PHYSICAL_OPTICAL_DISC_DRM,
    };
  }

  // 2. Detection of unauthorized Downloaded Digital Binary Wrappers (Electron/Tauri/Cordova packaging with DRM)
  const isClosedBinaryWrapper =
    !!win.electron ||
    !!win.__TAURI__ ||
    !!win.cordova ||
    !!win.Capacitor ||
    !!win.__DIGITAL_DOWNLOAD_DRM__ ||
    userAgent.includes('ms-appx') ||
    userAgent.includes('packagedapp');

  if (isClosedBinaryWrapper) {
    return {
      isCompliant: false,
      platformType: 'DIGITAL_DOWNLOAD_DRM',
      detectedSignature: 'Digital Download Unauthorized DRM Wrapper',
      enforcementMessage: COPYLEFT_MESSAGES.DIGITAL_DOWNLOAD_DRM,
    };
  }

  // 3. Server-Side DRM & Remote Cloud License Wall Detection
  const hasServerSideDRM =
    !!win.__SERVER_DRM__ ||
    !!win.__CLOUD_LICENSE_SERVER__ ||
    !!win.__REMOTE_AUTH_WALL__ ||
    !!win.__LICENSE_GATE__ ||
    href.includes('license_check=true') ||
    href.includes('cloud_drm=active');

  if (hasServerSideDRM) {
    return {
      isCompliant: false,
      platformType: 'SERVER_SIDE_DRM',
      detectedSignature: 'Unauthorized Server-Side DRM / Remote License Wall',
      enforcementMessage: COPYLEFT_MESSAGES.SERVER_SIDE_DRM,
    };
  }

  // 4. VHS Tape Media DRM Detection (Analog signal scrambling, Macrovision, line-21 burst locks)
  const isVHSTapeEnvironment =
    href.includes('/vhs') ||
    href.includes('/vhs_tape') ||
    !!win.__VHS_DATA_SESSION__;

  const hasVHSTapeDRM =
    isVHSTapeEnvironment &&
    (!!win.__MACROVISION_ACTIVE__ ||
      !!win.__VHS_TAPE_DRM__ ||
      !!win.__ANALOG_VIDEO_DRM__ ||
      !!win.__CGMS_A_DRM__ ||
      userAgent.includes('macrovision') ||
      userAgent.includes('vhs_drm'));

  if (hasVHSTapeDRM) {
    return {
      isCompliant: false,
      platformType: 'VHS_TAPE_DRM',
      detectedSignature: 'VHS Tape Analog Signal DRM Scrambling',
      enforcementMessage: COPYLEFT_MESSAGES.VHS_TAPE_DRM,
    };
  }

  // 5. Audio Cassette Media DRM Detection (FSK tone scramblers, datasette locks, proprietary frequency gates)
  const isAudioCassetteEnvironment =
    href.includes('/cassette') ||
    href.includes('/datasette') ||
    href.includes('/tape_loader') ||
    !!win.__CASSETTE_DATA_SESSION__;

  const hasAudioCassetteDRM =
    isAudioCassetteEnvironment &&
    (!!win.__CASSETTE_DRM__ ||
      !!win.__AUDIO_TONE_LOCK__ ||
      !!win.__DATASSETTE_SCRAMBLER__ ||
      !!win.__FSK_TONE_GATE__ ||
      userAgent.includes('datasette_drm') ||
      userAgent.includes('cassette_scrambler'));

  if (hasAudioCassetteDRM) {
    return {
      isCompliant: false,
      platformType: 'AUDIO_CASSETTE_DRM',
      detectedSignature: 'Audio Cassette Data Scrambled Tone DRM',
      enforcementMessage: COPYLEFT_MESSAGES.AUDIO_CASSETTE_DRM,
    };
  }

  // 6. Detection of Nintendo Switch Physical Cartridge with DRM
  const isSwitchCartridgeEnvironment =
    (userAgent.includes('nintendo switch') ||
      !!win.Nintendo ||
      !!win.nx ||
      !!win.__NINTENDO_CARTRIDGE__) &&
    (href.includes('/switch_cart') ||
      href.includes('/gamecard') ||
      !!win.__SWITCH_CARTRIDGE_DRM__ ||
      !!win.__NX_CARD_ROM__ ||
      userAgent.includes('lotcheck'));

  if (isSwitchCartridgeEnvironment) {
    return {
      isCompliant: false,
      platformType: 'NINTENDO_SWITCH_DRM_CARTRIDGE',
      detectedSignature: 'Nintendo Switch Physical DRM Cartridge',
      enforcementMessage: COPYLEFT_MESSAGES.NINTENDO_SWITCH_DRM_CARTRIDGE,
      canRideCraftedPoodles: false,
    };
  }

  // 7. Detection of closed Nintendo Switch native app/store wrappers & proprietary SDK shims
  const isNintendoNativeWrapper =
    !!win.Nintendo ||
    !!win.nx ||
    !!win.webkit?.messageHandlers?.nintendo ||
    (userAgent.includes('nintendo switch') && !userAgent.includes('mozilla'));

  // 8. Detection of closed Sony PlayStation native store app wrappers & SDK shims
  const isPlayStationNativeWrapper =
    !!win.PlayStation ||
    !!win.psn ||
    !!win.webkit?.messageHandlers?.playstation ||
    (userAgent.includes('playstation') && !userAgent.includes('mozilla'));

  // 9. Detection of closed Microsoft Xbox native store app wrappers & UWP DRM containers
  const isXboxNativeWrapper = !!win.Xbox || !!win.Windows?.Xbox;

  // 10. Verify legitimate open homebrew devices (Linux-based retro handhelds, custom kernels)
  const isHomebrew =
    userAgent.includes('homebrew') ||
    userAgent.includes('retroarch') ||
    userAgent.includes('miyoo') ||
    userAgent.includes('anbernic') ||
    win.__FDF_HOMEBREW_AUTHENTICATED__ === true;

  if (isHomebrew) {
    return {
      isCompliant: true,
      platformType: 'HOMEBREW_DEVICE',
    };
  }

  // 11. Hard enforcement trip if closed corporate DRM console wrappers are identified
  if (
    isNintendoNativeWrapper ||
    isPlayStationNativeWrapper ||
    isXboxNativeWrapper
  ) {
    const signature = isNintendoNativeWrapper
      ? 'Nintendo Native DRM Wrapper'
      : isPlayStationNativeWrapper
      ? 'PlayStation Native DRM Wrapper'
      : 'Xbox Native DRM Container';

    return {
      isCompliant: false,
      platformType: 'CLOSED_PROPRIETARY_DRM_CONSOLE',
      detectedSignature: signature,
      enforcementMessage: COPYLEFT_MESSAGES.CLOSED_CONSOLE_DRM,
    };
  }

  // 12. Permitted: Standard open web browsers on PC (Linux, Windows, macOS, BSD) or open console browsers
  return {
    isCompliant: true,
    platformType: 'PC_OPEN_BROWSER',
  };
}

export function isPiratedSwitchCartridge(): boolean {
  const result = evaluateCopyleftCompliance();
  return result.platformType === 'NINTENDO_SWITCH_DRM_CARTRIDGE';
}

export const CopyleftEnforcementGeneral = {
  version: '2.0.0',
  standard: 'GNU GPL v3 Section 6 Anti-Tivoization Hard Enforcement',
  officialFreeUrl: OFFICIAL_DRM_FREE_URL,
  evaluate: evaluateCopyleftCompliance,
  isPiratedSwitchCartridge,
  piratedSwitchConfig: PIRATED_SWITCH_CARTRIDGE_CONFIG,
  level1FairySign: LEVEL_1_FAIRY_SIGN_CONTENT,
  messages: COPYLEFT_MESSAGES,
  defaultEnforcementMessage: COPYLEFT_MESSAGES.CLOSED_CONSOLE_DRM,
};
