import { SoundContext } from '../../../SoundContext';
import { playInteractSound as playCategorizedInteractSound } from '@/src/System/Sound/SFX/Category/UI_System';

export const I_Sounds = {
  async playInteractSound(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedInteractSound(context, x, y, z);
  },
};
