import { SoundContext } from '../../../SoundContext';
import { playWallHit as playCategorizedWallHit } from '@/src/System/Sound/SFX/Category/Building_Blocks/Obstacles';
import { playWindInBushes as playCategorizedWindInBushes } from '@/src/System/Sound/SFX/Category/Ambience';

export const W_Sounds = {
  async playWindInBushes(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedWindInBushes(context, x, y, z);
  },

  async playWallHit(contextState: any, area: string = 'Foyer', x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedWallHit(contextState, area, x, y, z);
  },
};
