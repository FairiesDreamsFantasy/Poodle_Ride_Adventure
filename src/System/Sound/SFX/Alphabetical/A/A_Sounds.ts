import { SoundContext } from '../../../SoundContext';
import { playArchwayReverb as playCategorizedArchwayReverb } from '@/src/System/Sound/SFX/Category/Building_Blocks/Archways';
import {
  playAmbientChimes as playCategorizedAmbientChimes,
  playAmbientFarm as playCategorizedAmbientFarm,
  playAmbientStreet as playCategorizedAmbientStreet,
  playAmbientGarden as playCategorizedAmbientGarden,
  startAmbientGarden as startCategorizedAmbientGarden,
} from '@/src/System/Sound/SFX/Category/Ambience';
import { playAscendingBeep as playCategorizedAscendingBeep } from '@/src/System/Sound/SFX/Category/UI_System';

export const A_Sounds = {
  async playAmbientChimes(context: SoundContext, x: number = 0, y: number = 0, z: number = 0, volume: number = 0.06) {
    return playCategorizedAmbientChimes(context, x, y, z, volume);
  },

  async playAmbientFarm(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedAmbientFarm(context, x, y, z);
  },

  async playAmbientStreet(context: SoundContext, x: number = 0, y: number = 0, z: number = 0, volume: number = 0.055, filterFreq: number = 400) {
    return playCategorizedAmbientStreet(context, x, y, z, volume, filterFreq);
  },

  async playArchwayReverb(context: SoundContext, x: number = 0, y: number = 0, z: number = 0, volume: number = 0.4) {
    return playCategorizedArchwayReverb(context, x, y, z, volume);
  },

  async playAscendingBeep(context: SoundContext, step: number, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedAscendingBeep(context, step, x, y, z);
  },

  startAmbientGarden(context: SoundContext) {
    return startCategorizedAmbientGarden(context);
  },

  async playAmbientGarden(context: SoundContext, x: number = 0, y: number = 0, z: number = 0, volume: number = 0.04) {
    return playCategorizedAmbientGarden(context, x, y, z, volume);
  },
};
