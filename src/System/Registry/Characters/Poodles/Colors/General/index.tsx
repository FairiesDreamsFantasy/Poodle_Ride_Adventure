/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/**
 * Poodle Fur Color System
 * Scientific categorization of coat colors.
 */
export enum PoodleFurColor {
  WHITE = 'WHITE',
  YELLOW = 'YELLOW',
  CREAM = 'CREAM',
  BLUE = 'BLUE',
  GREEN = 'GREEN',
  RED = 'RED',
  GRAY = 'GRAY',
  BLACK = 'BLACK',
  ORANGE = 'ORANGE',
  INDIGO = 'INDIGO',
  VIOLET = 'VIOLET',
  PINK = 'PINK',
  BROWN = 'BROWN',
  GOLD = 'GOLD',
  SILVER = 'SILVER',
  BRONZE = 'BRONZE',
  AMBER = 'AMBER',
  LIGHT_YELLOW = 'LIGHT_YELLOW',
  RED_ORANGE = 'RED_ORANGE'
}

export const POODLE_FUR_COLOR_MAP: Record<string, PoodleFurColor> = {
  'Abigay Rose Kone': PoodleFurColor.WHITE,
  'Anninne-Amelia Rose Julisus': PoodleFurColor.RED_ORANGE,
  'Abigail Marigold Kenyatta': PoodleFurColor.CREAM,
  'Dymond Daisy Qin-Reynolds': PoodleFurColor.LIGHT_YELLOW,
  'Classic White Poodle': PoodleFurColor.WHITE,
  'White Poodle': PoodleFurColor.WHITE,
  'Olga-Olivia': PoodleFurColor.GRAY,
  'Chloe Joseph Gray-Michaels': PoodleFurColor.GRAY
};
