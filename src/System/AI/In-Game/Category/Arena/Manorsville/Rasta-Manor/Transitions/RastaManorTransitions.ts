import { Direction, GameState } from '@/src/System/Engine/Core/Types';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import { handleMeditationHallTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/M/MeditationHallTransitions';
import { handleMeditationHallLibraryTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/M/MeditationHallLibraryTransitions';
import { handleFoyerTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/F/FoyerTransitions';
import { handleRuggedPlayFieldTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/R/RuggedPlayFieldTransitions';
import { handleGymTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/G/GrandGymTransitions';
import { handleDressageTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/D/DressageGymTransitions';
import { handleBackPorchTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/B/BackPorchTransitions';
import { handleGardenTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/G/GardenTransitions';
import { handleFrontPorchTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/F/FrontPorchTransitions';
import { handleAnimalRideMeditationRoomTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/M/AnimalRideMeditationRoomTransitions';
import { handleLobbyTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/L/LobbyTransitions';
import { handleCellarTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/C/CellarTransitions';
import { handleCellarRampTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/F/Ramps/CellarRamp';
import { handleKitchenTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/K/KitchenTransitions';
import { handleDishWasherTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/D/DishWasherTransitions';
import { handlePlaceholderTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/P/PlaceholderTransitions';
import { handleGrandBallroomTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/G/GrandBallroomTransitions';
import { handleGrandPlaygroundTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/G/GrandPlaygroundTransitions';
import { handleGrandArcadeExtensionTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/G/GrandArcadeExtensionTransitions';
import { handleGrandDiningRoomTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/G/GrandDiningRoomTransitions';
import { handleSimulatedGardenAreaTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/S/SimulatedGardenAreaTransitions';
import { handleEastGrandArcadeTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/E/EastGrandArcadeTransitions';
import { handleEastCommunalSpaceTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/E/EastCommunalSpaceTransitions';
import { handleEmployeesLivingQuartersTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/E/EmployeesLivingQuartersTransitions';
import { handleWestCommunalSpaceTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/W/WestCommunalSpaceTransitions';
import { handleWestGrandArcadeTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/W/WestGrandArcadeTransitions';
import { handleManorPathTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/L/ManorPathTransitions';
import { handleMezzanineTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Southwest_Stairway_And_Ramps_Mezzanine/MezzanineTransitions';
import { handleSpectatorAreaTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Spectator_Area/SpectatorAreaTransitions';
import { handleBoilerRoomTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Cellar/B2/Boiler_Room/BoilerRoomTransitions';
import { handleCommunalStoreTransitions } from '@/src/Arena/Manorsville/Rasta-Manor/Communal_Store/CommunalStoreTransitions';

/**
 * System AI In-Game Transition Manager for Rasta-Manor.
 * Decouples transition mechanics from the Arena rendering module.
 */
export const handleRastaManorTransitions = (
  area: string,
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  doorwayStep: number,
  currentDims: { width: number, height: number },
  doorMin: number,
  doorMax: number,
  doorCenterX: number,
  state: GameState
): TransitionResult | null => {
  const isPorchArea = area === 'FrontPorch' || area === 'BackPorch' || area === 'Sidewalk' || area === 'Street';
  const isAtNorthDoor = nextY >= currentDims.height && nextX >= doorMin && nextX <= doorMax;
  const isAtSouthDoor = nextY <= 0 && nextX >= doorMin && nextX <= doorMax;

  switch (area) {
    case 'MeditationHall':
      return handleMeditationHallTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, state);
    case 'MeditationHallLibrary':
      return handleMeditationHallLibraryTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, state);
    case 'Foyer':
      return handleFoyerTransitions(area, gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, isAtNorthDoor, isAtSouthDoor, state);
    case 'TheGrandGym':
      return handleGymTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, state);
    case 'NarrowDressageGym':
      return handleDressageTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, state);
    case 'FrontPorch':
      return handleFrontPorchTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, isAtSouthDoor);
    case 'AnimalRideMeditationRoom':
      return handleAnimalRideMeditationRoomTransitions(nextX, nextY, direction, currentDims);
    case 'LobbyStairwayAndRamps':
      return handleLobbyTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, state);
    case 'SouthwestMezzanineStairwayAndRamps':
      return handleMezzanineTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, state);
    case 'SpectatorArea':
      return handleSpectatorAreaTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, state);
    case 'BoilerRoom':
      return handleBoilerRoomTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, state);
    case 'RuggedPlayField':
      return handleRuggedPlayFieldTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims);
    case 'BackPorch':
      return handleBackPorchTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims);
    case 'Garden':
      return handleGardenTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, isAtNorthDoor);
    case 'CellarRamp':
      if (direction === 'South' && nextY <= 0) {
        return {
          nextArea: 'Foyer' as any,
          nextX: 10,
          nextY: 1315,
          nextLevel: 'Floor',
          nextDoorwayStep: 0,
          msg: "You ascend from the cellar ramp back to the Floor Foyer.",
          isBlocked: false,
          shouldBark: false,
          barkMsg: "",
          barkCount: 1,
          isRampStep: false,
          isDescending: false
        };
      }
      if (direction === 'North' && nextY >= currentDims.height) {
        return {
          nextArea: 'Cellar' as any,
          nextX: 10,
          nextY: 1950,
          nextLevel: 'Cellar',
          nextDoorwayStep: 0,
          msg: "You descend the cellar ramp into the Cellar.",
          isBlocked: false,
          shouldBark: false,
          barkMsg: "",
          barkCount: 1,
          isRampStep: false,
          isDescending: false
        };
      }
      return null;
    case 'Cellar': {
      const cellarRampRes = handleCellarRampTransitions(direction, level, gridX, gridY, nextX, nextY, doorwayStep, state);
      if (cellarRampRes) return cellarRampRes;
      return handleCellarTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims);
    }
    case 'Kitchen':
      return handleKitchenTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims, state);
    case 'DishWasherArea':
      return handleDishWasherTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims);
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
    case 'SimulatedGardenArea':
      return handleSimulatedGardenAreaTransitions(gridX, gridY, nextX, nextY, level, direction, doorwayStep, currentDims);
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
