import { SoundContext } from '../../../SoundContext';
import { playThump as playCategorizedThump } from '@/src/System/Sound/SFX/Category/Animal/Rabbit';
import { toggleMute as categorizedToggleMute } from '@/src/System/Sound/SFX/Category/UI_System';

export const T_Sounds = {
  toggleMute(contextState: any) {
    return categorizedToggleMute(contextState);
  },

  async playThump(context: SoundContext, time: number, x: number, y: number, z: number) {
    return playCategorizedThump(context, time, x, y, z);
  },
};
