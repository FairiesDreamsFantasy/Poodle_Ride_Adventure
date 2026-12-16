import { SoundContext } from '../../../SoundContext';
import { playMultipleBarks as playCategorizedMultipleBarks } from '@/src/System/Sound/SFX/Category/Animal/Dog/Poodle/Bark';
import {
  playMagicWand as playCategorizedMagicWand,
  playMagicWandSound as playCategorizedMagicWandSound,
} from '@/src/System/Sound/SFX/Category/Objects_Items';

export const M_Sounds = {
  async playMagicWand(context: SoundContext) {
    return playCategorizedMagicWand(context);
  },

  async playMultipleBarks(contextState: any, count: number, x: number = 0, y: number = 0, z: number = 0, area: string = 'Foyer', animal: string = 'Abigay Rose Kone', barkType: string = 'Generic') {
    return playCategorizedMultipleBarks(contextState, count, x, y, z, area, animal, barkType);
  },

  async playMagicWandSound(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedMagicWandSound(context, x, y, z);
  },
};
