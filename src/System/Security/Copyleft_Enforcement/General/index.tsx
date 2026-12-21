/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/General/index.tsx
 *
 * GNU GPL v3 Section 6 Anti-Tivoization & Unauthorized DRM Prevention Engine
 * Adopted from Opossum Ride Adventure for Poodle Ride Adventure.
 */

import { captureRuntimeSnapshot, PhysicalMediaDescriptor } from '../Environment';
import {
  classifyOpenBrowserAndOS,
  OpenBrowserAndOSClassification,
  assessOpenOEMInstall,
  OpenOEMAssessment,
} from '../Browsers_And_OS';
import {
  assessFirmwareAndBIOS,
  FirmwareBiosAssessment,
} from '../Firmware_And_BIOS';
import {
  evaluateHomebrewOrModdedConsole,
  HomebrewEvaluationResult,
} from '../Homebrew_And_Modded_Consoles';
import {
  assessForkCompatibility,
  ForkCompatibilityAssessment,
} from '../Open_Forks';
import {
  DetectedDRMPlatformType,
  runAllUnauthorizedDRMDetectors,
} from '../DRM_Detectors';
import {
  fingerprintUnauthorizedDRMMedia,
  DRMMediaFingerprintReport,
} from '../DRM_Media_Fingerprint';

export const OFFICIAL_DRM_FREE_URL =
  'https://arcade.fairiesdreamsfantasy.com/Poodle_Ride_Adventure';

/**
 * Immutable O(1) runtime license seal (zero loops, zero runtime stalls).
 * Prevents silent permissive substitution (Apache-2.0 / MIT) over GNU GPL v3+
 * code or CC BY-SA 4.0 artistic assets.
 */
export const CANONICAL_LICENSE_SEAL = Object.freeze({
  codeLicense: 'GPL-3.0-or-later' as const,
  assetLicense: 'CC-BY-SA-4.0' as const,
  forbidsPermissiveRebrand: true as const,
});

export function verifyRuntimeLicenseSeal(): boolean {
  return (
    Object.isFrozen(CANONICAL_LICENSE_SEAL) &&
    CANONICAL_LICENSE_SEAL.codeLicense === 'GPL-3.0-or-later' &&
    CANONICAL_LICENSE_SEAL.assetLicense === 'CC-BY-SA-4.0' &&
    CANONICAL_LICENSE_SEAL.forbidsPermissiveRebrand === true
  );
}

export type CopyleftPlatformType =
  | 'PC_OPEN_BROWSER'
  | 'LEGITIMATE_DIGITAL_COPY'
  | 'HOMEBREW_DEVICE'
  | 'CLOSED_PROPRIETARY_DRM_CONSOLE'
  | 'PHYSICAL_OPTICAL_DISC_DRM'
  | 'DIGITAL_DOWNLOAD_DRM'
  | 'NINTENDO_SWITCH_DRM_CARTRIDGE'
  | 'SERVER_SIDE_DRM'
  | 'VHS_TAPE_DRM'
  | 'AUDIO_CASSETTE_DRM'
  | 'DRM_ENABLING_MEDIA_FINGERPRINT'
  | 'UNKNOWN';

export interface CopyleftPlatformCheckResult {
  isCompliant: boolean;
  platformType: CopyleftPlatformType;
  detectedSignature?: string;
  enforcementMessage?: string;
  canRideCraftedPoodles?: boolean;
  browserAndOS?: OpenBrowserAndOSClassification;
  forkAssessment?: ForkCompatibilityAssessment;
  homebrewInfo?: HomebrewEvaluationResult;
  oemAssessment?: OpenOEMAssessment;
  firmwareAssessment?: FirmwareBiosAssessment;
  drmMediaFingerprint?: DRMMediaFingerprintReport;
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

  // Active Unauthorized DRM-Enabling Media / Container Hijack
  DRM_ENABLING_MEDIA_FINGERPRINT:
    `Warning: Unauthorized DRM-enabling media locking (such as forced CDM/EME encryption, HDCP restrictions, hardware attestation locks, or a hijacked commercial container) was detected attempting to restrict this GNU GPL v3 game. Legitimate open browsers, FreeDOS, Linux, modded consoles, and community GPL v3 forks are always permitted without DRM. Please visit ${OFFICIAL_DRM_FREE_URL} for the authentic, DRM-Free release and full source code.`,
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

const DRM_PLATFORM_MESSAGE_MAP: Record<DetectedDRMPlatformType, string> = {
  PHYSICAL_OPTICAL_DISC_DRM: COPYLEFT_MESSAGES.PHYSICAL_OPTICAL_DISC_DRM,
  DIGITAL_DOWNLOAD_DRM: COPYLEFT_MESSAGES.DIGITAL_DOWNLOAD_DRM,
  SERVER_SIDE_DRM: COPYLEFT_MESSAGES.SERVER_SIDE_DRM,
  VHS_TAPE_DRM: COPYLEFT_MESSAGES.VHS_TAPE_DRM,
  AUDIO_CASSETTE_DRM: COPYLEFT_MESSAGES.AUDIO_CASSETTE_DRM,
  NINTENDO_SWITCH_DRM_CARTRIDGE: COPYLEFT_MESSAGES.NINTENDO_SWITCH_DRM_CARTRIDGE,
  CLOSED_PROPRIETARY_DRM_CONSOLE: COPYLEFT_MESSAGES.CLOSED_CONSOLE_DRM,
  DRM_ENABLING_MEDIA_FINGERPRINT: COPYLEFT_MESSAGES.DRM_ENABLING_MEDIA_FINGERPRINT,
};

function formatEnforcementMessageWithTrace(
  baseMessage: string,
  fingerprint: DRMMediaFingerprintReport
): string {
  if (!fingerprint.isUnauthorizedDRMMedia || fingerprint.fingerprintId === 'NONE') {
    return baseMessage;
  }
  const trace = fingerprint.physicalMediaTrace;
  return (
    `${baseMessage} ` +
    `[Counterfeit Trace ID: ${fingerprint.fingerprintId} | ` +
    `Watermark Stamp: ${fingerprint.watermarkFingerprintTag} | ` +
    `Medium: ${trace.mediumLabel} | ` +
    `Blocked DRM: ${trace.lockMechanisms.join(', ')}]`
  );
}

/**
 * Scientifically calibrated modular copyleft verification pipeline.
 *
 * Evaluation order:
 * 1. Capture zero-fingerprinting runtime + browser-free physical media snapshot.
 * 2. Classify open browsers, open OSes, open OEM systems, BIOS/UEFI firmware, and legitimate digital copies.
 * 3. Honor authorized Homebrew devices, open Linux handhelds, and modified gaming consoles
 *    PRIOR to closed-wrapper checks so modded hardware is never falsely blocked.
 * 4. Run calibrated two-factor unauthorized DRM detectors + active-only physical/software DRM
 *    fingerprinting across BOTH browser and browser-free runtimes (physical discs, cartridges, etc.).
 * 5. Fail-open default (`LEGITIMATE_DIGITAL_COPY` when browser-free or verified clean archive/disc backup;
 *    `PC_OPEN_BROWSER` in web browsers) guaranteeing players with legitimate digital or disc copies are
 *    never affected.
 */
export function evaluateCopyleftCompliance(
  mediaContext?: PhysicalMediaDescriptor
): CopyleftPlatformCheckResult {
  const snapshot = captureRuntimeSnapshot(mediaContext);

  const browserAndOS = classifyOpenBrowserAndOS(snapshot);
  const forkAssessment = assessForkCompatibility(snapshot);
  const oemAssessment = assessOpenOEMInstall(snapshot);
  const firmwareAssessment = assessFirmwareAndBIOS(snapshot);
  const drmMediaFingerprint = fingerprintUnauthorizedDRMMedia(snapshot);

  // Stage 1: Authorized Homebrew devices, open handhelds & modified gaming consoles
  const homebrewInfo = evaluateHomebrewOrModdedConsole(snapshot);
  if (homebrewInfo.isHomebrew) {
    return {
      isCompliant: true,
      platformType: 'HOMEBREW_DEVICE',
      detectedSignature: homebrewInfo.matchedLabel,
      browserAndOS,
      forkAssessment,
      homebrewInfo,
      oemAssessment,
      firmwareAssessment,
      drmMediaFingerprint,
    };
  }

  // Stage 2: Calibrated unauthorized DRM detectors + browser-free physical/software DRM fingerprint
  const drmMatch = runAllUnauthorizedDRMDetectors(snapshot);
  if (drmMatch) {
    const baseMessage = DRM_PLATFORM_MESSAGE_MAP[drmMatch.platformType];
    return {
      isCompliant: false,
      platformType: drmMatch.platformType,
      detectedSignature: drmMatch.detectedSignature,
      enforcementMessage: formatEnforcementMessageWithTrace(baseMessage, drmMediaFingerprint),
      canRideCraftedPoodles: drmMatch.canRideCraftedPoodles,
      browserAndOS,
      forkAssessment,
      homebrewInfo,
      oemAssessment,
      firmwareAssessment,
      drmMediaFingerprint,
    };
  }

  // Stage 3: Fail-open compliance for all open browsers, browser-free digital copies, writable discs & OEM homebrew discs
  const cleanPlatformType: CopyleftPlatformType =
    !snapshot.hasBrowserGlobals ||
    forkAssessment.channel === 'LEGITIMATE_DIGITAL_COPY' ||
    snapshot.physicalMedia.isWritableOpticalMedia ||
    snapshot.physicalMedia.isLegitOemHomebrewDisc
      ? 'LEGITIMATE_DIGITAL_COPY'
      : 'PC_OPEN_BROWSER';

  return {
    isCompliant: true,
    platformType: cleanPlatformType,
    browserAndOS,
    forkAssessment,
    homebrewInfo,
    oemAssessment,
    firmwareAssessment,
    drmMediaFingerprint,
  };
}

export function isPiratedSwitchCartridge(mediaContext?: PhysicalMediaDescriptor): boolean {
  const result = evaluateCopyleftCompliance(mediaContext);
  return result.platformType === 'NINTENDO_SWITCH_DRM_CARTRIDGE';
}

export const CopyleftEnforcementGeneral = Object.freeze({
  version: '3.5.0',
  standard: 'GNU GPL v3.0-or-later Section 6 Anti-Tivoization, CC-BY-SA-4.0 Asset Sovereignty, Browser-Free Physical Disc Forensics & Anti-Permissive-Loophole Enforcement',
  licenseSeal: CANONICAL_LICENSE_SEAL,
  verifyRuntimeLicenseSeal,
  officialFreeUrl: OFFICIAL_DRM_FREE_URL,
  evaluate: evaluateCopyleftCompliance,
  isPiratedSwitchCartridge,
  piratedSwitchConfig: PIRATED_SWITCH_CARTRIDGE_CONFIG,
  level1FairySign: LEVEL_1_FAIRY_SIGN_CONTENT,
  messages: COPYLEFT_MESSAGES,
  defaultEnforcementMessage: COPYLEFT_MESSAGES.CLOSED_CONSOLE_DRM,
});
