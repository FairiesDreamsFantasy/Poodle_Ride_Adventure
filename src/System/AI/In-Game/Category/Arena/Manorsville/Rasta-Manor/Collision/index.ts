/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Collision/index.ts
 *
 * Unified Arena AI Collision Entry Point for Rasta-Manor and Connected
 * Manorsville Exterior Corridors (FrontPorch, BackPorch, Sidewalk, Street).
 */

export { handleFoyerCollision } from './Rooms/FoyerCollision';
export { handleCellarCollision } from './Rooms/CellarCollision';
export { handleRuggedPlayFieldCollision } from './Rooms/RuggedPlayFieldCollision';
export { handleMeditationHallCollision } from './Rooms/MeditationHallCollision';
export { handleKitchenCollision } from './Rooms/KitchenCollision';
export { handleDishWasherCollision } from './Rooms/DishWasherCollision';
export { handleTheGrandPlaygroundCollision } from './Rooms/TheGrandPlaygroundCollision';
export { handleSimulatedGardenAreaCollision } from './Rooms/SimulatedGardenAreaCollision';
export { handleGymCollision } from './Rooms/GymCollision';
export { handleDressageCollision } from './Rooms/DressageCollision';
export { handleLibraryCollision } from './Rooms/LibraryCollision';
export { handleGrandDiningRoomCollision } from './Rooms/GrandDiningRoomCollision';
export { handleLobbyCollision } from './Rooms/LobbyCollision';
export { handleWestGrandArcadeCollision } from './Rooms/WestGrandArcadeCollision';
export { handleEastGrandArcadeCollision } from './Rooms/EastGrandArcadeCollision';
export {
  handleGrandBallroomCollision,
  checkEmployeeDoorClearance,
} from './Rooms/GrandBallroomCollision';

export {
  handleScientificPorchCollision,
  handleScientificStreetAndSidewalkCollision,
} from './PorchAndStreetCollision';
