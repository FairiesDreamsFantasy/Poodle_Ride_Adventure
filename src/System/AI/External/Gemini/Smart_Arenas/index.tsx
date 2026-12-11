export * from './Types';
export * from './Naming';
export * from './Serializer';
export * from './RamDisk';
export * from './LocalArenaStoreBridge';
export * from './Offline';
export * from './Generator';
export * from '../Arena/Template';

import { SmartArenaAIgenerator } from './Generator';
import { SmartArenaOfflineGenerator } from './Offline';

export class SmartArenas extends SmartArenaAIgenerator {
  public static generateOfflineProceduralArena = SmartArenaOfflineGenerator.generateOfflineProceduralArena;
}

export default SmartArenas;
