import { SoundContext } from '../../../SoundContext';
import { playCollarGraspSound as playCategorizedCollarGraspSound } from '@/src/System/Sound/SFX/Category/Animal/Dog/Poodle/Interactions';
import { playCollisionSound as playCategorizedCollisionSound } from '@/src/System/Sound/SFX/Category/Building_Blocks/Obstacles';
import { playCustomBeep as playCategorizedCustomBeep } from '@/src/System/Sound/SFX/Category/UI_System';

export const C_Sounds = {
  async playCollarGraspSound(context: SoundContext, x: number = 0, y: number = 0, z: number = 0, volumeMultiplier: number = 1.0, animal: string = 'Abigay Rose Kone') {
    return playCategorizedCollarGraspSound(context, x, y, z, volumeMultiplier, animal);
  },

  async playCollisionSound(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedCollisionSound(context, x, y, z);
  },

  async playCustomBeep(context: SoundContext, freq: number, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedCustomBeep(context, freq, x, y, z);
  },
};
