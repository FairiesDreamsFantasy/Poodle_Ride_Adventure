/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { RiderCharacter, RiderPOVSpec } from '@/src/types';

export * from '@/src/Characters/Riders/Philip/2-D/PhilipRenderer';

export const PHILIP_POV: RiderPOVSpec = {
  cameraHeightOffset: 66,
  eyeLevelOffset: 3.5,
  fieldOfView: 95,
  handsSkinColor: '#3b2219',
  handsShadowColor: '#2a1811',
  sleevesColor: '#4682b4',
  sleevesHighlightColor: '#5f9ea0',
  sleevePattern: 'solid',
};

export const PHILIP: RiderCharacter = {
  id: 'philip',
  name: 'Philip',
  skinColor: '#3b2219',
  ethnicity: 'Black',
  gender: 'male',
  hair: 'black hair',
  outfit: 'steel blue attire',
  shoes: 'dark shoes',
  height: '5 feet and 6 inches',
  heritage: 'Ally Rider (Uncategorized)',
  category: 'uncategorized',
  isBabylonFree: false,
  povSpec: PHILIP_POV,
};
