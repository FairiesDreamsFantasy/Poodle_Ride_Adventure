import { SoundContext } from '../../../SoundContext';
import {
  playRabbitGrunt as playCategorizedRabbitGrunt,
  playRabbitJumpSound as playCategorizedRabbitJumpSound,
  playRabbitMoveSound as playCategorizedRabbitMoveSound,
  playRabbitPurrSound as playCategorizedRabbitPurrSound,
  playRabbitCluckingSound as playCategorizedRabbitCluckingSound,
} from '@/src/System/Sound/SFX/Category/Animal/Rabbit';
import { playReturnUprightSound as playCategorizedReturnUprightSound } from '@/src/System/Sound/SFX/Category/Animal/Dog/Poodle/Interactions';
import { playRunningJumpSound as playCategorizedRunningJumpSound } from '@/src/System/Sound/SFX/Category/Animal/Dog/Poodle/Movement';
import {
  playRampAscend as playCategorizedRampAscend,
  playRampDescend as playCategorizedRampDescend,
  playRampBeep as playCategorizedRampBeep,
} from '@/src/System/Sound/SFX/Category/Building_Blocks/Ramps';
import {
  playRockingHorse as playCategorizedRockingHorse,
  playRockingGoat as playCategorizedRockingGoat,
  playRibbonGraspSound as playCategorizedRibbonGraspSound,
} from '@/src/System/Sound/SFX/Category/Objects_Items';
import { playRailwayRumble as playCategorizedRailwayRumble } from '@/src/System/Sound/SFX/Category/Vehicles';
import { CaribbeanRegistry } from '../../../BGM/Caribbean';

export const R_Sounds = {
  async playRabbitGrunt(context: SoundContext) {
    return playCategorizedRabbitGrunt(context);
  },

  async playRabbitJumpSound(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedRabbitJumpSound(context, x, y, z);
  },

  async playRunningJumpSound(context: SoundContext, area: string = 'Foyer', x: number = 0, y: number = 0, z: number = 0, animal: string = 'Abigay Rose Kone') {
    return playCategorizedRunningJumpSound(context, area, x, y, z, animal);
  },

  async playRockingHorse(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedRockingHorse(context, x, y, z);
  },

  async playRockingGoat(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedRockingGoat(context, x, y, z);
  },

  async playRailwayRumble(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedRailwayRumble(context, x, y, z);
  },

  async playRibbonGraspSound(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedRibbonGraspSound(context, x, y, z);
  },

  async playReturnUprightSound(context: SoundContext, x: number = 0, y: number = 0, z: number = 0, volumeMultiplier: number = 1.0, animal: string = 'Abigay Rose Kone') {
    return playCategorizedReturnUprightSound(context, x, y, z, volumeMultiplier, animal);
  },

  async playRampAscend(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedRampAscend(context, x, y, z);
  },

  async playRampDescend(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedRampDescend(context, x, y, z);
  },

  async playRampBeep(context: SoundContext, step: number, isDescending: boolean = false, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedRampBeep(context, step, isDescending, x, y, z);
  },

  async playRabbitMoveSound(contextState: any, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedRabbitMoveSound(contextState, x, y, z);
  },

  async playRabbitPurrSound(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedRabbitPurrSound(context, x, y, z);
  },

  async playRabbitCluckingSound(context: SoundContext, x: number = 0, y: number = 0, z: number = 0, count: number = 5) {
    return playCategorizedRabbitCluckingSound(context, x, y, z, count);
  },

  startReggae(contextState: any) {
    return CaribbeanRegistry.Reggae.startReggae(contextState);
  },

  stopReggae(contextState: any) {
    return CaribbeanRegistry.Reggae.stopReggae(contextState);
  },
};
