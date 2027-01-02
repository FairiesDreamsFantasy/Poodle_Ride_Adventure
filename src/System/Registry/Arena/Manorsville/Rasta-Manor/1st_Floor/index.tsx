/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { FoyerRegistry } from './Foyer';
import { FloorFoyerRegistry } from './Floor_Foyer';
import { SimulatedGardenAreaRegistry } from './Simulated_Garden_Area';
import { BackPorchRegistry } from './Back_Porch';

export * from './Floor_Foyer';

/**
 * 1st Floor Registry
 */
export const FirstFloorRegistry = {
  foyer: FoyerRegistry,
  floorFoyer: FloorFoyerRegistry,
  simulatedGardenArea: SimulatedGardenAreaRegistry,
  backPorch: BackPorchRegistry,
};

