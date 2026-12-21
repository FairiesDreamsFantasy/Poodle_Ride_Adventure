/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Engine/Science/Acoustics/ReverbProfiles.ts
 *
 * Canonical Environmental Reverberation Presets & Data Structures.
 * Consolidated from legacy alphabetical Reverberation_Effects_List into Science/Acoustics.
 */

export interface ReverbProfile {
  name: string;
  delayTime: number; // in seconds
  gain: number; // intensity (0 to 1)
  feedback: number; // feedback amount (0 to 1)
  filterFreq?: number; // optional low-pass filter frequency
  disableInternalEcho?: boolean; // If true, built-in synthetic dry echoes are suppressed in favor of room RT60 reverb
}

export const GENERIC_REVERB: ReverbProfile = {
  name: 'Generic',
  delayTime: 0.1,
  gain: 0.3,
  feedback: 0.2,
  filterFreq: 1000,
  disableInternalEcho: true,
};

export const NO_REVERB: ReverbProfile = {
  name: 'No Effect',
  delayTime: 0,
  gain: 0,
  feedback: 0,
  filterFreq: 20000,
};

export const ALLEY_REVERB: ReverbProfile = {
  name: 'Alley',
  delayTime: 0.08,
  gain: 0.4,
  feedback: 0.3,
  filterFreq: 2000,
};

export const CAVE_REVERB: ReverbProfile = {
  name: 'Cave',
  delayTime: 0.25,
  gain: 0.6,
  feedback: 0.5,
  filterFreq: 800,
  disableInternalEcho: true,
};

export const CITIES_REVERB: ReverbProfile = {
  name: 'Cities',
  delayTime: 0.12,
  gain: 0.3,
  feedback: 0.2,
  filterFreq: 1500,
};

export const FORESTS_REVERB: ReverbProfile = {
  name: 'Forests',
  delayTime: 0.15,
  gain: 0.2,
  feedback: 0.1,
  filterFreq: 1200,
};

export const HALLWAY_REVERB: ReverbProfile = {
  name: 'Hallway',
  delayTime: 0.15,
  gain: 0.45,
  feedback: 0.35,
  filterFreq: 1200,
  disableInternalEcho: true,
};

export const HANGER_REVERB: ReverbProfile = {
  name: 'Hanger',
  delayTime: 0.4,
  gain: 0.5,
  feedback: 0.45,
  filterFreq: 1500,
  disableInternalEcho: true,
};

export const MOUNTAINS_REVERB: ReverbProfile = {
  name: 'Mountains',
  delayTime: 0.5,
  gain: 0.3,
  feedback: 0.2,
  filterFreq: 2000,
};

export const PARKING_LOT_REVERB: ReverbProfile = {
  name: 'Parking Lot',
  delayTime: 0.2,
  gain: 0.5,
  feedback: 0.4,
  filterFreq: 1800,
};

export const STONE_ROOM_REVERB: ReverbProfile = {
  name: 'Stone Room',
  delayTime: 0.18,
  gain: 0.55,
  feedback: 0.4,
  filterFreq: 1000,
};

export const STONE_CORRIDOR_REVERB: ReverbProfile = {
  name: 'Stone Corridor',
  delayTime: 0.22,
  gain: 0.6,
  feedback: 0.45,
  filterFreq: 1100,
};
