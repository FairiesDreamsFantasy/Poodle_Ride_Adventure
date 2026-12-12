/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PoodleOption {
  id: string;
  name: string;
  category: 'Crafted' | 'Classic';
  shoulderHeight: string;
  length: string;
  width: string;
  coatColor: string;
  tiara: string;
  collar: string;
  nose: string;
  barkType: 'BOW' | 'Classic_A';
  movementMode: 'Gallop';
  previewColor: string;
  previewTiaraColor: string;
}

export const CRAFTED_POODLE_OPTIONS: PoodleOption[] = [
  {
    id: 'abigay',
    name: 'Abigay Rose Kone',
    category: 'Crafted',
    shoulderHeight: '6 feet (10 feet to tiara)',
    length: '8 feet',
    width: '50 inches',
    coatColor: 'Thick white fur',
    tiara: 'Pink tiara with heart gem',
    collar: 'Pink collar with horizontal white diamonds and large diamond charm',
    nose: 'Warm and dry pink button nose with mirror shine',
    barkType: 'BOW',
    movementMode: 'Gallop',
    previewColor: '#FFFFFF',
    previewTiaraColor: '#C71585'
  },
  {
    id: 'anninne_amelia',
    name: 'Anninne-Amelia Rose Julisus',
    category: 'Crafted',
    shoulderHeight: '6 feet (10.5 feet to golden tiara)',
    length: '8 feet',
    width: '56 inches',
    coatColor: 'White body with wavy red-orange hair',
    tiara: 'Golden tiara with vertical diamond gem',
    collar: 'Gold collar with horizontal red and green diamonds and horizontal charm',
    nose: 'Warm and dry red-orange rounded nose with mirror shine',
    barkType: 'BOW',
    movementMode: 'Gallop',
    previewColor: '#FFFFFF',
    previewTiaraColor: '#FFD700'
  },
  {
    id: 'abigail',
    name: 'Abigail Marigold Kenyatta',
    category: 'Crafted',
    shoulderHeight: '5 feet and 3 inches',
    length: '7 feet',
    width: '44 inches',
    coatColor: 'Shaded cream and marigold',
    tiara: 'Rose-gold tiara with pink floral gem',
    collar: 'Rose-gold collar with embossed diamonds',
    nose: 'Warm and dry nose with mirror shine',
    barkType: 'BOW',
    movementMode: 'Gallop',
    previewColor: '#FFF8DC',
    previewTiaraColor: '#B76E79'
  },
  {
    id: 'dymond',
    name: 'Dymond Daisy Qin-Reynolds',
    category: 'Crafted',
    shoulderHeight: '5 feet and 5 inches',
    length: '7 feet',
    width: '46 inches',
    coatColor: 'Light-yellow fur',
    tiara: 'Tiara with glowing heart gem',
    collar: 'Dynamic color collar with horizontal diamond charm',
    nose: 'Warm and dry nose with mirror shine',
    barkType: 'BOW',
    movementMode: 'Gallop',
    previewColor: '#FFFFE0',
    previewTiaraColor: '#FF69B4'
  }
];
