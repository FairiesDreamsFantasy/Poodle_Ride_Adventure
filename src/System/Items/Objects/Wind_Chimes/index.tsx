/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { playClassicMonophonicChime } from './Classic';
import { playPolyphonicChimes } from './Garden_Tea_Party_Themed';
import { drawWindChimes } from './Animations';

/**
 * Wind Chimes Main Registry
 */

export { WindChimes } from './WindChimes';
export * from './Classic';
export { PolyphonicWindChime, drawPolyphonicWindChime, playPolyphonicChimes } from './Garden_Tea_Party_Themed';
export * from './Animations';
