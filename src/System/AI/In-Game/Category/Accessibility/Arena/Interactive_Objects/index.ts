/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Accessibility/Arena/Interactive_Objects/index.ts
 *
 * Tier-1 Interactive Object Inspector for Information Input ('i' / 'q').
 * Detects nearby or ahead interactive items, levers, switches, elevators,
 * sliding doors, barn doors, hot-water valves, vending machines, and ornate gates,
 * announcing what the object is, its live state, and how to interact—without
 * exposing raw X/Y coordinates or room dimensions.
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import { MANOR_OBJECTS, type InteractiveObject } from '@/src/Warp_Houses/Allisons_Manor/Manor/InteractiveObjects';
import { ALLISONS_GATE_DESCRIPTION } from '@/src/Warp_Houses/Allisons_Manor/GateLogic';
import type { ArenaInspectionResult } from '../Types';

interface DynamicMechanismSpec {
  id: string;
  areas: string[];
  x: number;
  y: number;
  radius: number;
  facingHint?: ('North' | 'South' | 'East' | 'West')[];
  describe: (state: GameState) => string;
}

const DYNAMIC_INTERACTIVE_MECHANISMS: DynamicMechanismSpec[] = [
  {
    id: 'simulated_garden_sliding_door',
    areas: ['SimulatedGardenArea'],
    x: 1000,
    y: 0,
    radius: 36,
    facingHint: ['South'],
    describe: (state) => {
      const doorState = state.isSimulatedGardenDoorOpen ? 'open' : 'closed';
      return `Interactive sliding door ahead: the 20-foot wide sliding door with Japanese and Ethiopian window latticework leading to the Meditation Hall. It is currently ${doorState}. Press Enter or Space to ${state.isSimulatedGardenDoorOpen ? 'close' : 'open'} it.`;
    },
  },
  {
    id: 'meditation_hall_north_sliding_door',
    areas: ['MeditationHall'],
    x: 1000,
    y: 2000,
    radius: 36,
    facingHint: ['North'],
    describe: (state) => {
      const doorState = state.isSimulatedGardenDoorOpen ? 'open' : 'closed';
      return `Interactive sliding door ahead: the Tarsis sliding door connecting the Meditation Hall to the Simulated Garden Area. It is currently ${doorState}. Press Enter or Space to toggle it.`;
    },
  },
  {
    id: 'lobby_elevator_door',
    areas: ['LobbyStairwayAndRamps'],
    x: 980,
    y: 980,
    radius: 65,
    describe: (state) => {
      const doorState = state.isElevatorDoorOpen ? 'open' : 'closed';
      return `Interactive Rasta-Manor Lobby Elevator at the Northeast corner with brushed steel doors and floor indicator chimes. The elevator doors are currently ${doorState}. Press Enter or Space to operate the doors.`;
    },
  },
  {
    id: 'mezzanine_elevator_door',
    areas: ['SouthwestMezzanineStairwayAndRamps'],
    x: 980,
    y: 980,
    radius: 65,
    describe: (state) => {
      const doorState = state.isElevatorDoorOpen ? 'open' : 'closed';
      return `Interactive Rasta-Manor Mezzanine Elevator at the Northeast corner with steel doors descending to the Lobby. The elevator doors are currently ${doorState}. Press Enter or Space to operate the doors.`;
    },
  },
  {
    id: 'barn_front_door',
    areas: ['Barn'],
    x: 1000,
    y: 0,
    radius: 35,
    facingHint: ['South'],
    describe: (state) => {
      const barnOpen = Boolean((state as GameState & { isBarnDoorOpen?: boolean }).isBarnDoorOpen);
      const doorState = barnOpen ? 'open' : 'closed';
      return `Interactive timber Barn Door. It is currently ${doorState}. Press Enter or Space to ${barnOpen ? 'close' : 'open'} it.`;
    },
  },
  {
    id: 'dishwasher_hot_water_valve',
    areas: ['DishWasherArea'],
    x: 500,
    y: 485,
    radius: 160,
    facingHint: ['North'],
    describe: () =>
      `Interactive utility fixture along the North wall: insulated hot-water pipes connected to each commercial dishwasher with a red shutoff valve labeled "Hot water supply On/Off", currently set to ON.`,
  },
  {
    id: 'back_porch_vending_machines',
    areas: ['BackPorch'],
    x: 7850,
    y: 125,
    radius: 180,
    facingHint: ['East', 'North'],
    describe: () =>
      `Interactive amenity row: three Back Porch vending machines stocked with chilled drinks and snacks near the East end of the veranda.`,
  },
  {
    id: 'allisons_ornate_gate',
    areas: ['AllisonsDecisionZone', 'AllisonsPorch'],
    x: 50,
    y: 95,
    radius: 40,
    facingHint: ['North', 'South'],
    describe: () => `Interactive manor gate: ${ALLISONS_GATE_DESCRIPTION}`,
  },
  {
    id: 'meditation_library_librarian_door',
    areas: ['MeditationHallLibrary'],
    x: 1000,
    y: 10,
    radius: 45,
    facingHint: ['South'],
    describe: () =>
      `Interactive Librarian Door at the South center of the Library: double steel doors fitted with a glowing status LED light.`,
  },
];

function computeDistance2D(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(ax - bx, ay - by);
}

function describeManorObject(obj: InteractiveObject, state: GameState): string {
  if (obj.id === 'wall_lever_3rd_floor') {
    const leverPosition = state.isLeverDown ? 'pulled down' : 'in the upright position';
    return `Interactive wall lever: ${obj.name}. ${obj.description} It is currently ${leverPosition}. Press Enter or Space to pull the lever.`;
  }
  if (obj.id === 'wallet') {
    return `Interactive item: ${obj.name}. ${obj.description}`;
  }
  const verb = obj.type === 'item' ? 'pick up or examine' : 'use';
  return `Interactive ${obj.type}: ${obj.name}. ${obj.description} Press Enter or Space to ${verb} it.`;
}

/**
 * Inspects whether the player is near or facing any interactive object or mechanism.
 */
export function inspectNearbyInteractiveObject(state: GameState): ArenaInspectionResult | null {
  const { area, gridX, gridY, direction } = state;

  // 1. Check MANOR_OBJECTS (Allison's Manor keys, figurine, lever, statue, wallet, umbrella, coins)
  let closestObj: { obj: InteractiveObject; dist: number } | null = null;
  for (const obj of MANOR_OBJECTS) {
    if (obj.area !== area) continue;
    const dist = computeDistance2D(gridX, gridY, obj.x, obj.y);
    const detectRange = Math.max(18, Math.max(obj.width, obj.height) + 14);
    if (dist <= detectRange && (!closestObj || dist < closestObj.dist)) {
      closestObj = { obj, dist };
    }
  }
  if (closestObj) {
    return {
      tier: 'interactive_object',
      text: describeManorObject(closestObj.obj, state),
    };
  }

  // 2. Check dynamic interactive mechanisms (doors, elevators, valves, vending machines, gates)
  let closestMech: { mech: DynamicMechanismSpec; dist: number } | null = null;
  for (const mech of DYNAMIC_INTERACTIVE_MECHANISMS) {
    if (!mech.areas.includes(area)) continue;
    const dist = computeDistance2D(gridX, gridY, mech.x, mech.y);
    if (dist > mech.radius) continue;
    if (
      mech.facingHint &&
      mech.facingHint.length > 0 &&
      dist > 24 &&
      !mech.facingHint.some((d) => direction.startsWith(d))
    ) {
      continue;
    }
    if (!closestMech || dist < closestMech.dist) {
      closestMech = { mech, dist };
    }
  }
  if (closestMech) {
    return {
      tier: 'interactive_object',
      text: closestMech.mech.describe(state),
    };
  }

  // 3. Check nearby uncollected Rainbow Coins in the current area (if active in state)
  if (Array.isArray(state.coins) && state.coins.length > 0) {
    let closestCoinDist = Infinity;
    for (const coin of state.coins) {
      if (coin.collected) continue;
      const dist = computeDistance2D(gridX, gridY, coin.x, coin.y);
      if (dist <= 22 && dist < closestCoinDist) {
        closestCoinDist = dist;
      }
    }
    if (closestCoinDist <= 22) {
      return {
        tier: 'interactive_object',
        text: 'Interactive collectible nearby: a shimmering Rainbow Coin glowing just ahead along your path. Ride into it to collect it.',
      };
    }
  }

  return null;
}
