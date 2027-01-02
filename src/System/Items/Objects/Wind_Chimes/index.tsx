/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { playClassicMonophonicChime } from './Classic';
import {
  PolyphonicWindChime,
  drawPolyphonicWindChime,
  playPolyphonicChimes,
} from './Garden_Tea_Party_Themed';

/**
 * Canonical Wind Chimes Main Registry (Flattened Animations wrapper)
 */
export { WindChimes, drawWindChimes } from './WindChimes';
export * from './Classic';
export { PolyphonicWindChime, drawPolyphonicWindChime, playPolyphonicChimes };
export { playClassicMonophonicChime };
