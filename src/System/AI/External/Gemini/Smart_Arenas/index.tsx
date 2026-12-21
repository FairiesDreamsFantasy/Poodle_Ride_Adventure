/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export * from './Types';
export * from './Naming';
export * from './Serializer';
export * from './RamDisk';
export * from './LocalArenaStoreBridge';
export * from './Offline';
export * from './Generator';
export * from './SectorGeometryEngine';
export * from './Preloader';
export * from './SmartArenasPolyglotBridge';
export * from '../Arena/Template';

import { SmartArenaAIgenerator } from './Generator';
import { SmartArenaOfflineGenerator } from './Offline';

export { SmartArenaAIgenerator as SmartArenaAIGenerator };

export class SmartArenas extends SmartArenaAIgenerator {
  public static generateOfflineProceduralArena = SmartArenaOfflineGenerator.generateOfflineProceduralArena;
  public static generateFromTemplate = SmartArenaOfflineGenerator.generateFromTemplate;
}

export default SmartArenas;
