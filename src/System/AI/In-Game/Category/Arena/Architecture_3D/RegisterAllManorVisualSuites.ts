/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Arena/Architecture_3D/RegisterAllManorVisualSuites.ts
 *
 * Registers every handcrafted 2-D, 3-D, Polygons, and Pixelations suite from
 * Rasta-Manor, Adventure House, and Wanda's Warp House into the central
 * ManorVisualSuiteRegistry so Visual Settings (2D, Simulated3D, Vintage3D,
 * 3D, Hybrid, 3DPlus, Super3D, Active3D, Auto) render with full architectural precision.
 */

import { registerManorVisualSpec } from './ManorVisualSuiteRegistry';

import { FloorFoyer3D } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Floor_Foyer';
import { Porch3D } from '@/src/Arena/Manorsville/Rasta-Manor/Front_Porch/Animations/3d/index';
import { BackPorch3D } from '@/src/Arena/Manorsville/Rasta-Manor/Back_Porch/Animations/3-D/index';
import { Garden3D } from '@/src/Arena/Manorsville/Rasta-Manor/Garden/Animations/3-D/index';
import { EastCommunalSpace3D } from '@/src/Arena/Manorsville/Rasta-Manor/Communal_Spaces/East/Animations/3-D/index';
import { WestCommunalSpace3D } from '@/src/Arena/Manorsville/Rasta-Manor/Communal_Spaces/West/Animations/3-D/index';
import { EastGrandArcade3D } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/East_Grand_Arcade/Animations/3-D/index';
import { WestGrandArcade3D } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/West_Grand_Arcade/Animations/3-D/index';
import { GrandBallroom3D } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Grand_Ballroom/Animations/3-D/index';
import { GrandDiningRoom3D } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Grand_Dining_Room/Animations/3-D/index';
import { Kitchen3D } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Kitchen';
import { DishWasher3D } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Dish_Washer_Area_4_1st_Floor_Kitchen';
import { MeditationHallsLibrary3D } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Meditation_Halls_Library/Animations/3-D/index';
import { NarrowDressageGym3D } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Narrow_Dressage_Gym/Animations/3-D/index';
import { RuggedPlayField3D } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Rugged_Play_Field/Animations/3-D/index';
import { SimulatedGardenArea3D } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Simulated_Garden_Area/Animations/3-D/index';
import { TheGrandGym3D } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/The_Grand_Gym/Animations/3-D/index';
import { TheGrandPlayground3D } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/The_Grand_Playground/Animations/3-D/index';
import { LivingQuarters3D } from '@/src/Arena/Manorsville/Rasta-Manor/Employees_Living_Quarters';
import { DiningRoomMezzanine3D } from '@/src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Dining_Room_Mezzanine/Animations/3-D/index';
import { EastCommunalSpaceMezzanine3D } from '@/src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/East_Communal_Space_Mezzanine/Animations/3-D/index';
import { WestCommunalSpaceMezzanine3D } from '@/src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/West_Communal_Space_Mezzanine/Animations/3-D/index';
import { GrandBallroomsMezzanine3D } from '@/src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Grand_Ballrooms_Mezzanine/Animations/3-D/index';
import { GrandPlaygroundsMezzanine3D } from '@/src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Grand_Playgrounds_Mezzanine/Animations/3-D/index';
import { MeditationHallsMezzanine3D } from '@/src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Meditation_Halls_Mezzanine/Animations/3-D/index';
import { SkyFoyer3D } from '@/src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Sky_Foyer';
import { SouthwestStairwayAndRampsMezzanine3D } from '@/src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Southwest_Stairway_And_Ramps_Mezzanine/Animations/3-D/index';
import { ThreeDAnimations as AdventureHouse3D } from '@/src/Arena/Manorsville/Adventure_House/Animations/3-D/index';
import { ThreeDAnimations as WandasWarpHouse3D } from '@/src/Warp_Houses/Wandas_Warp_House/Animations/3-D/index';
import { ThreeDAnimations as WandaFarm3D } from '@/src/Warp_Houses/Wandas_Warp_House/Farm_and_Western/Animations/3-D/index';
import { ThreeDAnimations as WandaSquare3D } from '@/src/Warp_Houses/Wandas_Warp_House/Square_House/Animations/3-D/index';

let isInitialized = false;

export function ensureAllManorVisualSuitesRegistered(): void {
  if (isInitialized) return;
  isInitialized = true;

  registerManorVisualSpec('Foyer', FloorFoyer3D.spec);
  registerManorVisualSpec('FoyerWest1', FloorFoyer3D.spec);
  registerManorVisualSpec('FoyerWest2', FloorFoyer3D.spec);
  registerManorVisualSpec('FoyerEast1', FloorFoyer3D.spec);
  registerManorVisualSpec('FoyerEast2', FloorFoyer3D.spec);

  registerManorVisualSpec('FrontPorch', Porch3D.spec);
  registerManorVisualSpec('MiniFrontPorch', Porch3D.spec);
  registerManorVisualSpec('BackPorch', BackPorch3D.spec);
  registerManorVisualSpec('MiniBackPorch', BackPorch3D.spec);
  registerManorVisualSpec('Garden', Garden3D.spec);
  registerManorVisualSpec('MiniGarden', Garden3D.spec);

  registerManorVisualSpec('EastCommunalSpace', EastCommunalSpace3D.spec);
  registerManorVisualSpec('WestCommunalSpace', WestCommunalSpace3D.spec);
  registerManorVisualSpec('EastGrandArcade', EastGrandArcade3D.spec);
  registerManorVisualSpec('WestGrandArcade', WestGrandArcade3D.spec);
  registerManorVisualSpec('GrandBallroom', GrandBallroom3D.spec);
  registerManorVisualSpec('GrandDiningRoom', GrandDiningRoom3D.spec);
  registerManorVisualSpec('GrandDiningRoomExtra', GrandDiningRoom3D.spec);
  registerManorVisualSpec('GrandDiningRoomEast', GrandDiningRoom3D.spec);
  registerManorVisualSpec('Kitchen', Kitchen3D.spec);
  registerManorVisualSpec('DishWasherArea', DishWasher3D.spec);
  registerManorVisualSpec('MeditationHallLibrary', MeditationHallsLibrary3D.spec);
  registerManorVisualSpec('NarrowDressageGym', NarrowDressageGym3D.spec);
  registerManorVisualSpec('RuggedPlayField', RuggedPlayField3D.spec);
  registerManorVisualSpec('SimulatedGardenArea', SimulatedGardenArea3D.spec);
  registerManorVisualSpec('TheGrandGym', TheGrandGym3D.spec);
  registerManorVisualSpec('TheGrandPlayground', TheGrandPlayground3D.spec);
  registerManorVisualSpec('EmployeesLivingQuarters', LivingQuarters3D.spec);

  registerManorVisualSpec('DiningRoomMezzanine', DiningRoomMezzanine3D.spec);
  registerManorVisualSpec('EastCommunalSpaceMezzanine', EastCommunalSpaceMezzanine3D.spec);
  registerManorVisualSpec('WestCommunalSpaceMezzanine', WestCommunalSpaceMezzanine3D.spec);
  registerManorVisualSpec('GrandBallroomsMezzanine', GrandBallroomsMezzanine3D.spec);
  registerManorVisualSpec('GrandPlaygroundsMezzanine', GrandPlaygroundsMezzanine3D.spec);
  registerManorVisualSpec('MeditationHallsMezzanine', MeditationHallsMezzanine3D.spec);
  registerManorVisualSpec('SkyFoyer', SkyFoyer3D.spec);
  registerManorVisualSpec('SouthwestMezzanineStairwayAndRamps', SouthwestStairwayAndRampsMezzanine3D.spec);

  registerManorVisualSpec('AdventureHouseFoyer', AdventureHouse3D.spec);
  registerManorVisualSpec('AdventureHouseHallway', AdventureHouse3D.spec);
  registerManorVisualSpec('AdventureHouseTeaRoom', AdventureHouse3D.spec);
  registerManorVisualSpec('AdventureHouseNarrowHallway', AdventureHouse3D.spec);
  registerManorVisualSpec('AdventureHouseMusicRoom', AdventureHouse3D.spec);
  registerManorVisualSpec('AdventureHouseBridgeHallway', AdventureHouse3D.spec);
  registerManorVisualSpec('AdventureHouseTrenchHallway', AdventureHouse3D.spec);

  registerManorVisualSpec('WandasWarpHouse', WandasWarpHouse3D.spec);
  registerManorVisualSpec('WandaWestBarnWarpHouse', WandaFarm3D.spec);
  registerManorVisualSpec('WandaWestFarmHallway', WandaFarm3D.spec);
  registerManorVisualSpec('WandaEastSquareHouse', WandaSquare3D.spec);
  registerManorVisualSpec('WandaEastBrickHallway', WandaSquare3D.spec);
}
