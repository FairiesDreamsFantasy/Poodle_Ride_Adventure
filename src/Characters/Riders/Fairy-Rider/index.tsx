/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/** Fairy Rider Entry */
import { RiderCharacter, RiderPOVSpec } from '@/src/types';
import { RIDER_COLORS } from '@/src/Characters/Riders/Fairy-Rider/Animations/Color_Palette';

export * from '@/src/Characters/Riders/Fairy-Rider/Animations';
export * from '@/src/Characters/Riders/Fairy-Rider/Description';
export * from '@/src/Characters/Riders/Fairy-Rider/POV';

export const FAIRY_RIDER_POV: RiderPOVSpec = {
  cameraHeightOffset: 64,
  eyeLevelOffset: 3.5,
  fieldOfView: 95,
  handsSkinColor: RIDER_COLORS.skin,
  handsShadowColor: RIDER_COLORS.shadow,
  sleevesColor: RIDER_COLORS.onesie,
  sleevesHighlightColor: RIDER_COLORS.accent,
  sleeveAccentColor: RIDER_COLORS.accent,
  sleevePattern: 'solid',
};

export const FAIRY_RIDER: RiderCharacter = {
  id: 'fairy-rider',
  name: 'Fairy-Rider',
  skinColor: RIDER_COLORS.skin,
  ethnicity: 'Black person',
  gender: 'male',
  hair: 'black hair',
  outfit: 'blue onesie',
  shoes: 'black shoes',
  height: '5 feet and 4 inches',
  heritage: 'Babylon-Free, Rastafarian',
  category: 'primary',
  isBabylonFree: true,
  povSpec: FAIRY_RIDER_POV,
};
