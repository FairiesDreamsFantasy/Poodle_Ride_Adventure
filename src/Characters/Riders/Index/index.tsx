/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { RiderCharacter, RiderPOVSpec } from '@/src/types';
import { FAIRY_RIDER } from '@/src/Characters/Riders/Fairy-Rider';
import { MARY } from '@/src/Characters/Riders/Mary';
import { EDWARD } from '@/src/Characters/Riders/Edward';
import { GEORGE_BLAKE, GEORGE } from '@/src/Characters/Riders/George_Blake';
import { ANGELA_BLAKE, ANGELA } from '@/src/Characters/Riders/Angela_Blake';
import { SEAN_WHITE, SEAN } from '@/src/Characters/Riders/Sean_White';
import { SHANNON_WHITE, SHANNON } from '@/src/Characters/Riders/Shannon_White';
import { FEMMY } from '@/src/Characters/Riders/Femmy';

/**
 * Registry of all 8 Babylon-Free Rider characters.
 */
export const RIDER_CHARACTERS: RiderCharacter[] = [
  FAIRY_RIDER,
  MARY,
  EDWARD,
  GEORGE_BLAKE,
  ANGELA_BLAKE,
  SEAN_WHITE,
  SHANNON_WHITE,
  FEMMY
];

export const RIDER_POV_SPECS: Record<string, RiderPOVSpec> = {
  'fairy-rider': {
    id: 'fairy-rider',
    name: 'Fairy-Rider',
    cameraHeightOffset: 64,
    eyeLevelOffset: 3.2,
    fieldOfView: 95,
    handsSkinColor: '#3b2219',
    handsSkinShadow: '#2a1811',
    sleevesColor: '#0000ff',
    sleevesShadow: '#00008b',
    sleevePattern: 'vertical_lines',
    accentColor: '#00008b',
    hairColor: '#000000',
    outfitBaseColor: '#0000ff',
    shoeColor: '#000000',
    heightInches: 64,
    isCompactRider: false
  },
  'mary': {
    id: 'mary',
    name: 'Mary',
    cameraHeightOffset: 75,
    eyeLevelOffset: 4.0,
    fieldOfView: 95,
    handsSkinColor: '#F5F5F5',
    handsSkinShadow: '#E0E0E0',
    sleevesColor: '#FFC0CB',
    sleevesShadow: '#F472B6',
    sleevePattern: 'flower_accents',
    accentColor: '#FFD700',
    hairColor: '#FFFFFF',
    outfitBaseColor: '#FFC0CB',
    shoeColor: '#C0C0C0',
    heightInches: 75,
    isCompactRider: false
  },
  'edward': {
    id: 'edward',
    name: 'Edward',
    cameraHeightOffset: 73,
    eyeLevelOffset: 3.5,
    fieldOfView: 90,
    handsSkinColor: '#E6C199',
    handsSkinShadow: '#C8A27A',
    sleevesColor: '#166534',
    sleevesShadow: '#14532D',
    sleevePattern: 'horizontal_yellow_stripes',
    accentColor: '#FACC15',
    headgearType: 'football_helmet',
    hairColor: '#B91C1C',
    outfitBaseColor: '#166534',
    shoeColor: '#FFFFFF',
    heightInches: 73,
    isCompactRider: false
  },
  'george': {
    id: 'george',
    name: 'George Blake',
    cameraHeightOffset: 52,
    eyeLevelOffset: 2.8,
    fieldOfView: 95,
    handsSkinColor: '#C68A4C',
    handsSkinShadow: '#A36F38',
    sleevesColor: '#E5A93C',
    sleevesShadow: '#B45309',
    sleevePattern: 'beehive_hexagons_yellow',
    accentColor: '#FACC15',
    headgearType: 'crown_red',
    hairColor: '#111111',
    outfitBaseColor: '#E5A93C',
    shoeColor: '#16A34A',
    heightInches: 52,
    isCompactRider: true
  },
  'angela': {
    id: 'angela',
    name: 'Angela Blake',
    cameraHeightOffset: 80,
    eyeLevelOffset: 4.2,
    fieldOfView: 95,
    handsSkinColor: '#F5C7A9',
    handsSkinShadow: '#D4A386',
    sleevesColor: '#F8FAFC',
    sleevesShadow: '#CBD5E1',
    sleevePattern: 'cinderella_pink_apron',
    accentColor: '#F472B6',
    headgearType: 'tiara_gold_red',
    hairColor: '#B91C1C',
    outfitBaseColor: '#F8FAFC',
    shoeColor: '#FFFFFF',
    heightInches: 80,
    isCompactRider: false
  },
  'sean_white': {
    id: 'sean_white',
    name: 'Sean White',
    cameraHeightOffset: 39,
    eyeLevelOffset: 2.4,
    fieldOfView: 95,
    handsSkinColor: '#4B2E1E',
    handsSkinShadow: '#361F12',
    sleevesColor: '#FFFFFF',
    sleevesShadow: '#E5E7EB',
    sleevePattern: 'indigo_horizontal_stripes',
    accentColor: '#312E81',
    headgearType: 'yellow_hat',
    hairColor: '#4B2E1E',
    outfitBaseColor: '#FFFFFF',
    shoeColor: '#EA580C',
    heightInches: 39,
    isCompactRider: true
  },
  'shannon_white': {
    id: 'shannon_white',
    name: 'Shannon White',
    cameraHeightOffset: 71.5,
    eyeLevelOffset: 3.8,
    fieldOfView: 95,
    handsSkinColor: '#D2A679',
    handsSkinShadow: '#B88B5D',
    sleevesColor: '#60A5FA',
    sleevesShadow: '#2563EB',
    sleevePattern: 'cinderella_white_apron',
    accentColor: '#FFFFFF',
    headgearType: 'tiara_silver_moon',
    hairColor: '#FACC15',
    outfitBaseColor: '#60A5FA',
    shoeColor: '#FFFFFF',
    heightInches: 71.5,
    isCompactRider: false
  },
  'femmy': {
    id: 'femmy',
    name: 'Femmy',
    cameraHeightOffset: 47,
    eyeLevelOffset: 3.5,
    fieldOfView: 95,
    handsSkinColor: '#5C3826',
    handsSkinShadow: '#402417',
    sleevesColor: '#F5F5DC',
    sleevesShadow: '#E2E2C8',
    sleevePattern: 'rainbow_circles_black_stripes',
    accentColor: '#000000',
    hairColor: '#B22222',
    outfitBaseColor: '#F5F5DC',
    shoeColor: '#FFD700',
    heightInches: 47,
    isCompactRider: true
  }
};

export function getRiderPOVSpec(characterNameOrId?: string): RiderPOVSpec {
  if (!characterNameOrId) return RIDER_POV_SPECS['fairy-rider'];
  const key = characterNameOrId.toLowerCase().replace(/[\s-]/g, '_');
  if (RIDER_POV_SPECS[key]) return RIDER_POV_SPECS[key];
  if (key.includes('fairy')) return RIDER_POV_SPECS['fairy-rider'];
  if (key.includes('mary')) return RIDER_POV_SPECS['mary'];
  if (key.includes('edward')) return RIDER_POV_SPECS['edward'];
  if (key.includes('george')) return RIDER_POV_SPECS['george'];
  if (key.includes('angela')) return RIDER_POV_SPECS['angela'];
  if (key.includes('sean')) return RIDER_POV_SPECS['sean_white'];
  if (key.includes('shannon')) return RIDER_POV_SPECS['shannon_white'];
  if (key.includes('femmy')) return RIDER_POV_SPECS['femmy'];
  return RIDER_POV_SPECS['fairy-rider'];
}

export const RidersIndex = {
  id: 'riders_index',
  list: RIDER_CHARACTERS,
  count: RIDER_CHARACTERS.length,
  getById: (id: string) =>
    RIDER_CHARACTERS.find(r => r.id === id || r.name.toLowerCase() === id.toLowerCase()),
  standard: '10000%_ULTRA_BROAD',
  timestamp: new Date().toISOString()
};

export {
  FAIRY_RIDER,
  MARY,
  EDWARD,
  GEORGE_BLAKE,
  ANGELA_BLAKE,
  SEAN_WHITE,
  SHANNON_WHITE,
  FEMMY,
  GEORGE,
  ANGELA,
  SEAN,
  SHANNON
};
