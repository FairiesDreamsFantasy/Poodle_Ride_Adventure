/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction, GameState } from '@/src/System/Engine/Core/Types';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import { handleFrontDoorTransition } from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/Foyer/Archways/FrontDoor';
import { handleSouthDoorTransition } from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/Foyer/Archways/SouthDoor';
import { handleWestArchwayTransitions } from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/Foyer/Archways/WestArchways';
import { handleEastArchwayTransitions } from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/Foyer/Archways/EastArchways';
import { handleCellarDoorTransition } from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/Foyer/Archways/CellarDoor';
import { handleSkyRampTransitions } from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/Foyer/Ramps/SkyRamp';
import { handleCellarRampTransitions } from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/Foyer/Ramps/CellarRamp';

export const handleFoyerTransitions = (
  area: string,
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  doorwayStep: number,
  currentDims: { width: number, height: number },
  isAtNorthDoor: boolean,
  isAtSouthDoor: boolean,
  state: GameState
): TransitionResult | null => {
  // 1. Delegate to archway handlers (FrontPorch exterior transitions are governed by SpatialPortalGraph)
  const northRes = handleFrontDoorTransition(direction, isAtNorthDoor, level, nextX, currentDims, doorwayStep);
  if (northRes) return northRes;

  const southRes = handleSouthDoorTransition(direction, isAtSouthDoor, level, nextX, currentDims, doorwayStep);
  if (southRes) return southRes;

  const westRes = handleWestArchwayTransitions(direction, level, nextX, nextY, doorwayStep);
  if (westRes) return westRes;

  const eastRes = handleEastArchwayTransitions(direction, level, currentDims, nextX, nextY, doorwayStep);
  if (eastRes) return eastRes;

  const cellarDoorRes = handleCellarDoorTransition(direction, level, gridY, nextX, nextY);
  if (cellarDoorRes) return cellarDoorRes;

  // 3. Delegate to ramp handlers
  const skyRampRes = handleSkyRampTransitions(direction, level, gridX, gridY, nextX, nextY, doorwayStep, state);
  if (skyRampRes) return skyRampRes;

  const cellarRampRes = handleCellarRampTransitions(direction, level, gridX, gridY, nextX, nextY, doorwayStep, state);
  if (cellarRampRes) return cellarRampRes;

  return null;
};
