/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { drawClassicWindChime, playClassicMonophonicChime } from './Classic';
import { drawPolyphonicWindChime, playPolyphonicChimes } from './Garden_Tea_Party_Themed';

export const drawWindChimes = (
  ctx: CanvasRenderingContext2D,
  type: 'Classic' | 'Polyphonic',
  x: number,
  y: number,
  time: number,
  flicker: number = 1.0,
  scale: number = 1.0
): void => {
  if (type === 'Classic') {
    drawClassicWindChime(ctx, x, y, time, flicker, scale);
  } else {
    drawPolyphonicWindChime(ctx, x, y, time, flicker, scale);
  }
};

/**
 * Wind Chimes Main Registry Object
 */
export const WindChimes = {
  Classic: {
    play: playClassicMonophonicChime,
  },
  GardenTeaParty: {
    play: playPolyphonicChimes,
  },
  draw: drawWindChimes,
};
