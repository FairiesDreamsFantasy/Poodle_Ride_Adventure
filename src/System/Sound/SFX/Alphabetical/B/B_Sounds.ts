
import { SoundContext } from '../../../SoundContext';
import { playBulldogBark as playCategorizedBulldogBark } from '@/src/System/Sound/SFX/Category/Animal/Dog/Bulldog';
import { playBushHit as playCategorizedBushHit } from '@/src/System/Sound/SFX/Category/Building_Blocks/Obstacles';

export const B_Sounds = {
  async playBulldogBark(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedBulldogBark(context, x, y, z);
  },

  async playBushHit(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedBushHit(context, x, y, z);
  }
};
