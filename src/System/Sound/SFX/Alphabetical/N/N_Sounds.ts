import { SoundContext } from '../../../SoundContext';
import { playNoInteractionSound as playCategorizedNoInteractionSound } from '@/src/System/Sound/SFX/Category/UI_System';

export const N_Sounds = {
  async playNoInteractionSound(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedNoInteractionSound(context, x, y, z);
  },
};
