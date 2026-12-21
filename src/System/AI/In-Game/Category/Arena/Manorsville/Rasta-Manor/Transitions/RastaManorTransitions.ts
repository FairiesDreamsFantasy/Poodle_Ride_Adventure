/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/RastaManorTransitions.ts
 *
 * Upgraded Computer-Science Arena AI Transition Manager for Rasta-Manor
 * and its Manorsville exterior corridors (FrontPorch, BackPorch, Sidewalk, Street).
 *
 * Completely decoupled from the legacy Arena/ rendering directory and
 * alphabetical A..Z folder clutter. Uses SpatialPortalGraph for exterior
 * porches/corridors and domain-organized AI handlers for interior wings.
 */

import { Direction, GameState } from '@/src/System/Engine/Core/Types';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import { formulateAreaMetrics } from '@/src/System/AI/In-Game/Category/Arena';

// Domain-Organized AI Transition Handlers (Zero Alphabetical A..Z Clutter)
import { handleExteriorPorchAndStreetTransitions } from './Handlers/Exterior/PorchAndStreetTransitions';
import { handleGardenTransitions } from './Handlers/Exterior/GardenTransitions';
import { handleManorPathTransitions } from './Handlers/Exterior/ManorPathTransitions';

import { handleFoyerTransitions } from './Handlers/Foyer/FoyerTransitions';
import { handleCellarRampTransitions } from './Handlers/Foyer/Ramps/CellarRamp';

import { handleMeditationHallTransitions } from './Handlers/Meditation_Wing/MeditationHallTransitions';
import { handleMeditationHallLibraryTransitions } from './Handlers/Meditation_Wing/MeditationHallLibraryTransitions';
import { handleAnimalRideMeditationRoomTransitions } from './Handlers/Meditation_Wing/AnimalRideMeditationRoomTransitions';
import { handleRuggedPlayFieldTransitions } from './Handlers/Meditation_Wing/RuggedPlayFieldTransitions';
import { handleSimulatedGardenAreaTransitions } from './Handlers/Meditation_Wing/SimulatedGardenAreaTransitions';

import { handleGrandBallroomTransitions } from './Handlers/Grand_Wing/GrandBallroomTransitions';
import { handleGrandPlaygroundTransitions } from './Handlers/Grand_Wing/GrandPlaygroundTransitions';
import { handleGrandArcadeExtensionTransitions } from './Handlers/Grand_Wing/GrandArcadeExtensionTransitions';
import { handleGrandDiningRoomTransitions } from './Handlers/Grand_Wing/GrandDiningRoomTransitions';
import { handleEastGrandArcadeTransitions } from './Handlers/Grand_Wing/EastGrandArcadeTransitions';
import { handleEastCommunalSpaceTransitions } from './Handlers/Grand_Wing/EastCommunalSpaceTransitions';
import { handleEmployeesLivingQuartersTransitions } from './Handlers/Grand_Wing/EmployeesLivingQuartersTransitions';
import { handleWestCommunalSpaceTransitions } from './Handlers/Grand_Wing/WestCommunalSpaceTransitions';
import { handleWestGrandArcadeTransitions } from './Handlers/Grand_Wing/WestGrandArcadeTransitions';

import { handleGymTransitions } from './Handlers/Service_And_Fitness/GrandGymTransitions';
import { handleDressageTransitions } from './Handlers/Service_And_Fitness/DressageGymTransitions';
import { handleLobbyTransitions } from './Handlers/Service_And_Fitness/LobbyTransitions';
import { handleCellarTransitions } from './Handlers/Service_And_Fitness/CellarTransitions';
import { handleKitchenTransitions } from './Handlers/Service_And_Fitness/KitchenTransitions';
import { handleDishWasherTransitions } from './Handlers/Service_And_Fitness/DishWasherTransitions';
import { handlePlaceholderTransitions } from './Handlers/Service_And_Fitness/PlaceholderTransitions';

// Specialized Rasta-Manor Sub-Arena Transition Handlers
import { handleMezzanineTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Southwest_Stairway_And_Ramps_Mezzanine/MezzanineTransitions';
import { handleSpectatorAreaTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Spectator_Area/SpectatorAreaTransitions';
import { handleBoilerRoomTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Cellar/B2/Boiler_Room/BoilerRoomTransitions';
import { handleCommunalStoreTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Communal_Store/CommunalStoreTransitions';

export const handleRastaManorTransitions = (
  area: string,
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  doorwayStep: number,
  currentDims: { width: number; height: number },
  doorMin: number,
  doorMax: number,
  _doorCenterX: number,
  state: GameState
): TransitionResult | null => {
  const isAtNorthDoor = nextY >= currentDims.height && nextX >= doorMin && nextX <= doorMax;
  const isAtSouthDoor = nextY <= 0 && nextX >= doorMin && nextX <= doorMax;

  switch (area) {
    // AI Spatial Portal Graph Exterior Porches & Manorsville Corridors
    case 'FrontPorch':
    case 'BackPorch':
    case 'Sidewalk':
    case 'Street':
      return handleExteriorPorchAndStreetTransitions(
        area,
        nextX,
        nextY,
        level,
        direction,
        doorwayStep,
        currentDims
      );

    // Meditation & Garden Wing
    case 'MeditationHall':
      return handleMeditationHallTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, state);
    case 'MeditationHallLibrary':
      return handleMeditationHallLibraryTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, state);
    case 'AnimalRideMeditationRoom':
      return handleAnimalRideMeditationRoomTransitions(nextX, nextY, direction, currentDims);
    case 'RuggedPlayField':
      return handleRuggedPlayFieldTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims);
    case 'SimulatedGardenArea':
      return handleSimulatedGardenAreaTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims);
    case 'Garden':
      return handleGardenTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, isAtNorthDoor);

    // Grand Foyer & Cellar Ramps
    case 'Foyer':
      return handleFoyerTransitions(area, gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, isAtNorthDoor, isAtSouthDoor, state);
    case 'CellarRamp': {
      const cellarMetrics = formulateAreaMetrics('Cellar');
      if (direction === 'South' && nextY <= 0) {
        return {
          nextArea: 'Foyer',
          nextX: 10,
          nextY: 1315,
          nextLevel: 'Floor',
          nextDoorwayStep: 0,
          msg: 'You ascend from the cellar ramp back to the Floor Foyer.',
          isBlocked: false,
          shouldBark: false,
          barkMsg: '',
          barkCount: 1,
          isRampStep: false,
          isDescending: false,
        };
      }
      if (direction === 'North' && nextY >= currentDims.height) {
        return {
          nextArea: 'Cellar',
          nextX: 10,
          nextY: Math.max(10, cellarMetrics.height - 50),
          nextLevel: 'Cellar',
          nextDoorwayStep: 0,
          msg: 'You descend the cellar ramp into the Cellar.',
          isBlocked: false,
          shouldBark: false,
          barkMsg: '',
          barkCount: 1,
          isRampStep: false,
          isDescending: false,
        };
      }
      return null;
    }
    case 'Cellar': {
      const cellarRampRes = handleCellarRampTransitions(direction, level, gridX, gridY, nextX, nextY, doorwayStep, state);
      if (cellarRampRes) return cellarRampRes;
      return handleCellarTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims);
    }
    case 'BoilerRoom':
      return handleBoilerRoomTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, state);

    // Service, Kitchen & Fitness Wing
    case 'Kitchen':
      return handleKitchenTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, state);
    case 'DishWasherArea':
      return handleDishWasherTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims);
    case 'TheGrandGym':
      return handleGymTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, state);
    case 'NarrowDressageGym':
      return handleDressageTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, state);
    case 'LobbyStairwayAndRamps':
      return handleLobbyTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, state);
    case 'SouthwestMezzanineStairwayAndRamps':
      return handleMezzanineTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, state);
    case 'SpectatorArea':
      return handleSpectatorAreaTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, state);

    // Grand Wing (Playground, Arcades, Dining, Ballroom, Communal Spaces)
    case 'GrandBallroom':
      return handleGrandBallroomTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, state);
    case 'EmployeesLivingQuarters':
      return handleEmployeesLivingQuartersTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims);
    case 'GrandArcadeExtension':
      return handleGrandArcadeExtensionTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims);
    case 'TheGrandPlayground':
    case 'RastaManor2ndFloor':
    case 'GrandPlaygroundPlaceholder1':
      return handleGrandPlaygroundTransitions(area, gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims);
    case 'WestCommunalSpace':
      return handleWestCommunalSpaceTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims);
    case 'CommunalStore':
      return handleCommunalStoreTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims);
    case 'WestGrandArcade':
      return handleWestGrandArcadeTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims);
    case 'GrandDiningRoom':
    case 'GrandDiningRoomExtra':
    case 'GrandDiningRoomEast':
    case 'RecyclingRoom':
      return handleGrandDiningRoomTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, state);
    case 'EastGrandArcade':
      return handleEastGrandArcadeTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims);
    case 'EastCommunalSpace':
      return handleEastCommunalSpaceTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims);

    // Brick Side Paths
    case 'WestManorPath':
      return handleManorPathTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, 'West');
    case 'EastManorPath':
      return handleManorPathTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, 'East');

    default:
      if (area.includes('West') || area.includes('East')) {
        return handlePlaceholderTransitions(area, gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims);
      }
      return null;
  }
};
