/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * PoodleSounds.ts
 * Sound directory for Abigail Marigold Kenyatta.
 * [PRESERVED ARTISTIC CRAFT]
 */

import { playElegantBark } from '@/src/Characters/Poodles/Abigail_Marigold_Kenyatta/Sounds/Elegant_Bark';
import { playAbigailGallopLogic } from '@/src/Characters/Poodles/Abigail_Marigold_Kenyatta/Sounds/Gallop_Sounds/AbigailGallopLogic';
import { SynthSurfaceType } from '@/src/System/Engine/Science/Acoustics';

export { playElegantBark };
export { playElegantBark as playAbigailBark };
// Aliases for the sound manager/poodle core
export const playPoodleBark = playElegantBark;

/**
 * Abigail's specialized 300ms gallop sound logic.
 * [Standardization AA]
 */
export async function playAbigailGallop(
    ctx: AudioContext,
    sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string
) {
    playAbigailGallopLogic(ctx, sfxConnector, surfaceType, hasReverb, area);
}

export const playPoodleGallop = playAbigailGallop;
