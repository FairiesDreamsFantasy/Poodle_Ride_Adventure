/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Animal/Poodle/Crafted_and_Classic/Templates/CraftedPoodleKinematicsTemplate.ts
 *
 * Declarative Kinematics Template & Zero-Fallback Registry for Crafted and Classic Poodles.
 * Enables ANY future crafted poodle (with 400ms, 300ms, or custom gallop rhythms) to plug
 * directly into the scientific running-jump, Cedella Adjustable Gait, and Arden Denis Smart Gait
 * pipelines without adding hardcoded character conditionals.
 *
 * STRICT ISOLATION:
 * - Babylonian characters (Olga-Olivia, Chloe Joseph Gray-Michaels, Priscilla) are NEVER registered here.
 */

import type { MovementMode } from '@/src/System/Engine/Core/Types/Movement';
import { GALLOP_INTERVAL_MS } from '@/src/Characters/Poodles/Abigay_Rose_Kone/Animations/Movements/MovementPowerhouse';
import { isBabylonianCharacter } from '@/src/System/AI/In-Game/Category/Sound/MovementAcousticsAI';

export type PoodleKinematicsClassification = 'Crafted' | 'Classic';

export interface CraftedPoodleKinematicsProfile {
  readonly id: string;
  readonly canonicalName: string;
  readonly aliases: readonly string[];
  readonly classification: PoodleKinematicsClassification;
  /** Authentic gallop cycle period in milliseconds (e.g. 400ms, 300ms, or any future cadence). */
  readonly gallopIntervalMs: number;
  /** Forward distance covered per single gallop stride (feet). */
  readonly baseGallopStrideFeet: number;
  /** Physiological run-up build-up window (ms) used to mathematically derive required gallop count. */
  readonly runUpWindowMs: number;
  /** Calibrated full-momentum running jump horizontal distance (feet). */
  readonly runningJumpBaseDistanceFeet: number;
  /** Airtime for a validated full-momentum running jump (ms). */
  readonly runningJumpDurationMs: number;
  /** Base airtime for a standard standing or forward hop (ms). */
  readonly standardJumpDurationMs: number;
  /** Whether Cedella adjustable gait cycling (W key) is permitted. */
  readonly allowsAdjustableGait: boolean;
  /** Whether Arden Denis Smart Gait (cruise control auto-shifting) is permitted. */
  readonly allowsSmartGait: boolean;
  /** Optional fixed gait lock (e.g., Classic White Poodle locked to Gallop). */
  readonly lockedGait?: MovementMode;
}

export interface FutureCraftedPoodleKinematicsConfig {
  id: string;
  canonicalName: string;
  aliases?: string[];
  classification?: PoodleKinematicsClassification;
  gallopIntervalMs: number;
  baseGallopStrideFeet?: number;
  runUpWindowMs?: number;
  runningJumpBaseDistanceFeet?: number;
  runningJumpDurationMs?: number;
  standardJumpDurationMs?: number;
  allowsAdjustableGait?: boolean;
  allowsSmartGait?: boolean;
  lockedGait?: MovementMode;
}

export const DEFAULT_SCIENTIFIC_KINEMATICS_TEMPLATE = {
  baseGallopStrideFeet: 16,
  runUpWindowMs: 1200,
  runningJumpBaseDistanceFeet: 35,
  runningJumpDurationMs: 800,
  standardJumpDurationMs: 500,
  allowsAdjustableGait: true,
  allowsSmartGait: true,
} as const;

/**
 * Factory template for registering future Crafted (or Classic) poodles with zero hardcoding.
 * Automatically validates positive scientific constants and applies safe calibrated defaults.
 */
export function createFutureCraftedPoodleProfile(
  config: FutureCraftedPoodleKinematicsConfig
): CraftedPoodleKinematicsProfile {
  const safeInterval = Math.max(150, Math.min(900, Math.round(config.gallopIntervalMs)));
  const safeStride = Math.max(8, config.baseGallopStrideFeet ?? DEFAULT_SCIENTIFIC_KINEMATICS_TEMPLATE.baseGallopStrideFeet);
  const safeRunUpWindow = Math.max(safeInterval * 2, config.runUpWindowMs ?? DEFAULT_SCIENTIFIC_KINEMATICS_TEMPLATE.runUpWindowMs);

  return {
    id: config.id,
    canonicalName: config.canonicalName,
    aliases: config.aliases ? [...config.aliases] : [],
    classification: config.classification ?? 'Crafted',
    gallopIntervalMs: safeInterval,
    baseGallopStrideFeet: safeStride,
    runUpWindowMs: safeRunUpWindow,
    runningJumpBaseDistanceFeet:
      config.runningJumpBaseDistanceFeet ?? DEFAULT_SCIENTIFIC_KINEMATICS_TEMPLATE.runningJumpBaseDistanceFeet,
    runningJumpDurationMs:
      config.runningJumpDurationMs ?? DEFAULT_SCIENTIFIC_KINEMATICS_TEMPLATE.runningJumpDurationMs,
    standardJumpDurationMs:
      config.standardJumpDurationMs ?? DEFAULT_SCIENTIFIC_KINEMATICS_TEMPLATE.standardJumpDurationMs,
    allowsAdjustableGait: config.allowsAdjustableGait ?? DEFAULT_SCIENTIFIC_KINEMATICS_TEMPLATE.allowsAdjustableGait,
    allowsSmartGait: config.allowsSmartGait ?? DEFAULT_SCIENTIFIC_KINEMATICS_TEMPLATE.allowsSmartGait,
    lockedGait: config.lockedGait,
  };
}

/**
 * Built-in scientific registry for all established Crafted and Classic poodles.
 * Future crafted poodles can append directly here or call registerCraftedPoodleKinematicsProfile().
 */
export const CRAFTED_AND_CLASSIC_POODLE_KINEMATICS_REGISTRY: CraftedPoodleKinematicsProfile[] = [
  createFutureCraftedPoodleProfile({
    id: 'abigay_rose_kone',
    canonicalName: 'Abigay Rose Kone',
    aliases: ['Abigay'],
    classification: 'Crafted',
    gallopIntervalMs: GALLOP_INTERVAL_MS, // 400ms Standardization "A"
  }),
  createFutureCraftedPoodleProfile({
    id: 'anninne_amelia_rose_julisus',
    canonicalName: 'Anninne-Amelia Rose Julisus',
    aliases: ['Anninne-Amelia'],
    classification: 'Crafted',
    gallopIntervalMs: GALLOP_INTERVAL_MS, // 400ms Standardization "A"
  }),
  createFutureCraftedPoodleProfile({
    id: 'dymond_daisy_qin_reynolds',
    canonicalName: 'Dymond Daisy Qin-Reynolds',
    aliases: ['Dymond'],
    classification: 'Crafted',
    gallopIntervalMs: GALLOP_INTERVAL_MS, // 400ms rhythm
  }),
  createFutureCraftedPoodleProfile({
    id: 'abigail_marigold_kenyatta',
    canonicalName: 'Abigail Marigold Kenyatta',
    aliases: ['Abigail'],
    classification: 'Crafted',
    gallopIntervalMs: 300, // 300ms Standardization "AA"
  }),
  createFutureCraftedPoodleProfile({
    id: 'white_poodle',
    canonicalName: 'Classic White Poodle',
    aliases: ['White Poodle', 'Classic Female White Poodle'],
    classification: 'Classic',
    gallopIntervalMs: GALLOP_INTERVAL_MS, // 400ms classic gallop
    allowsAdjustableGait: false,
    allowsSmartGait: false,
    lockedGait: 'Gallop',
  }),
];

/**
 * Registers a future crafted poodle profile dynamically into the scientific registry.
 * Rejects Babylonian characters to preserve strict architectural isolation.
 */
export function registerCraftedPoodleKinematicsProfile(
  profile: CraftedPoodleKinematicsProfile
): boolean {
  if (isBabylonianCharacter(profile.canonicalName)) {
    return false;
  }
  const existingIdx = CRAFTED_AND_CLASSIC_POODLE_KINEMATICS_REGISTRY.findIndex(
    (entry) => entry.id === profile.id || entry.canonicalName.toLowerCase() === profile.canonicalName.toLowerCase()
  );
  if (existingIdx >= 0) {
    CRAFTED_AND_CLASSIC_POODLE_KINEMATICS_REGISTRY[existingIdx] = profile;
  } else {
    CRAFTED_AND_CLASSIC_POODLE_KINEMATICS_REGISTRY.push(profile);
  }
  return true;
}

/**
 * Zero-Fallback lookup for Crafted and Classic poodle kinematics profiles.
 * Returns null for Olga-Olivia, Chloe, Priscilla, or any non-registered creature.
 */
export function resolveCraftedClassicKinematics(
  animalName?: string
): CraftedPoodleKinematicsProfile | null {
  if (!animalName) return null;
  if (isBabylonianCharacter(animalName)) return null;

  const normalized = animalName.trim().toLowerCase();
  for (const profile of CRAFTED_AND_CLASSIC_POODLE_KINEMATICS_REGISTRY) {
    if (
      profile.id.toLowerCase() === normalized ||
      profile.canonicalName.toLowerCase() === normalized ||
      profile.aliases.some((alias) => alias.toLowerCase() === normalized)
    ) {
      return profile;
    }
  }
  return null;
}

export function isCraftedOrClassicPoodle(animalName?: string): boolean {
  return resolveCraftedClassicKinematics(animalName) !== null;
}
