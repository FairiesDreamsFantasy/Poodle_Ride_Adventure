/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { GameState } from '@/src/System/AI/In-Game/Logic/GameLogic';
import {
  renderManor3DScene,
  type Manor3DSpec,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const ADVENTURE_HOUSE_3D_SPECS: Readonly<Record<string, Manor3DSpec>> = {
  AdventureHouseFoyer: {
    id: 'AdventureHouseFoyer',
    name: 'Adventure House Foyer',
    manor: 'Adventure House',
    ceilingHeightFeet: 15,
    floorPattern: 'checkered_black_red',
    floorPrimaryColor: '#1f1f24',
    floorSecondaryColor: '#c81e3a',
    wallColorDay: '#ffffff',
    wallColorNight: '#23232b',
    trimColor: '#d4af37',
    lighting: {
      ambientDay: '#ffffff',
      ambientNight: '#1c1c24',
      ceilingColorDay: '#f8fafc',
      ceilingColorNight: '#181820',
      lampCount: 9,
      lampColors: ['#f472b6', '#22c55e', '#3b82f6', '#eab308', '#ef4444', '#facc15', '#f97316', '#a855f7', '#4f46e5'],
      skylightCount: 0,
    },
    features: [
      { wall: 'North', kind: 'door', label: 'Brown Front Door & Rocking Goat', primaryColor: '#6b3e26', accentColor: '#d4af37' },
      { wall: 'South', kind: 'door', label: 'Hallway Door & Reading Yellow Kangaroo Statue', primaryColor: '#6b3e26', accentColor: '#facc15' },
      { wall: 'East', kind: 'artwork', label: 'Adventure House Welcome Plaque', primaryColor: '#facc15', accentColor: '#c81e3a' },
      { wall: 'West', kind: 'artwork', label: 'Manorsville Adventure Map', primaryColor: '#3b82f6', accentColor: '#d4af37' },
    ],
  },
  AdventureHouseHallway: {
    id: 'AdventureHouseHallway',
    name: 'Adventure House Hallway',
    manor: 'Adventure House',
    ceilingHeightFeet: 14,
    floorPattern: 'hardwood_plank',
    floorPrimaryColor: '#8d5524',
    floorSecondaryColor: '#6e411a',
    wallColorDay: '#f4efe6',
    wallColorNight: '#26211c',
    trimColor: '#8b5a2b',
    lighting: {
      ambientDay: '#faf5eb',
      ambientNight: '#211c17',
      ceilingColorDay: '#eee7db',
      ceilingColorNight: '#1c1814',
      lampCount: 5,
      lampColors: ['#fff4cc'],
      skylightCount: 0,
    },
    features: [
      { wall: 'North', kind: 'door', label: 'Brown Tea Room Door', primaryColor: '#6b3e26', accentColor: '#d4af37' },
      { wall: 'South', kind: 'door', label: 'Foyer Return Door', primaryColor: '#6b3e26', accentColor: '#d4af37' },
    ],
  },
  AdventureHouseTeaRoom: {
    id: 'AdventureHouseTeaRoom',
    name: 'Adventure House Tea Room',
    manor: 'Adventure House',
    ceilingHeightFeet: 16,
    floorPattern: 'ceramic_white',
    floorPrimaryColor: '#ffffff',
    floorSecondaryColor: '#eef2f6',
    wallColorDay: '#c7f0c9',
    wallColorNight: '#1c3320',
    trimColor: '#7cb342',
    lighting: {
      ambientDay: '#f3fff4',
      ambientNight: '#172a1a',
      ceilingColorDay: '#e6f9e7',
      ceilingColorNight: '#152518',
      lampCount: 4,
      lampColors: ['#fffbe6'],
      skylightCount: 8,
    },
    features: [
      { wall: 'Center', kind: 'furniture', label: 'Four Tea Tables & Red-and-White Rocking Horse', primaryColor: '#a66b3c', accentColor: '#dc2626' },
      { wall: 'North', kind: 'door', label: 'Narrow Hallway Door', primaryColor: '#6b3e26', accentColor: '#7cb342' },
      { wall: 'South', kind: 'door', label: 'Main Hallway Return Door', primaryColor: '#6b3e26', accentColor: '#7cb342' },
    ],
  },
  AdventureHouseNarrowHallway: {
    id: 'AdventureHouseNarrowHallway',
    name: 'Adventure House Narrow Hallway',
    manor: 'Adventure House',
    ceilingHeightFeet: 12,
    floorPattern: 'carpet_plush',
    floorPrimaryColor: '#2d6a4f',
    floorSecondaryColor: '#1b4332',
    wallColorDay: '#f6eed9',
    wallColorNight: '#242018',
    trimColor: '#b7a98c',
    lighting: {
      ambientDay: '#efe6d0',
      ambientNight: '#1a1711',
      ceilingColorDay: '#ebe1c8',
      ceilingColorNight: '#17140f',
      lampCount: 3,
      lampColors: ['#ffe6a7'],
      skylightCount: 0,
    },
    features: [
      { wall: 'North', kind: 'door', label: 'Music Room Entrance', primaryColor: '#1d3557', accentColor: '#d4af37' },
      { wall: 'South', kind: 'door', label: 'Tea Room Return Door', primaryColor: '#6b3e26', accentColor: '#d4af37' },
    ],
  },
  AdventureHouseMusicRoom: {
    id: 'AdventureHouseMusicRoom',
    name: 'Adventure House Music Room',
    manor: 'Adventure House',
    ceilingHeightFeet: 16,
    floorPattern: 'hardwood_plank',
    floorPrimaryColor: '#7c4d2b',
    floorSecondaryColor: '#5c371d',
    wallColorDay: '#1e3a5f',
    wallColorNight: '#0f1d30',
    trimColor: '#d4af37',
    lighting: {
      ambientDay: '#244570',
      ambientNight: '#0c1726',
      ceilingColorDay: '#172e4d',
      ceilingColorNight: '#0b1524',
      lampCount: 4,
      lampColors: ['#fff1b8'],
      skylightCount: 0,
    },
    features: [
      { wall: 'Center', kind: 'instrument', label: 'Center Grand Piano', primaryColor: '#18181b', accentColor: '#f8fafc' },
      { wall: 'North', kind: 'door', label: 'Bridge Hallway Portal', primaryColor: '#3b82f6', accentColor: '#d4af37' },
      { wall: 'South', kind: 'door', label: 'Narrow Hallway Door', primaryColor: '#6b3e26', accentColor: '#d4af37' },
    ],
  },
  AdventureHouseBridgeHallway: {
    id: 'AdventureHouseBridgeHallway',
    name: 'Adventure House Bridge Hallway',
    manor: 'Adventure House',
    ceilingHeightFeet: 18,
    floorPattern: 'hardwood_plank',
    floorPrimaryColor: '#996633',
    floorSecondaryColor: '#7a5228',
    wallColorDay: '#93c5fd',
    wallColorNight: '#172554',
    trimColor: '#d4af37',
    isOutdoor: true,
    hasGlassBarrier: true,
    hasBrassRailing: true,
    lighting: {
      ambientDay: '#dbeafe',
      ambientNight: '#172554',
      ceilingColorDay: '#bfdbfe',
      ceilingColorNight: '#0f172a',
      lampCount: 4,
      lampColors: ['#fef9c3'],
      skylightCount: 16,
    },
    features: [
      { wall: 'East', kind: 'window_row', label: '12-Foot Safety Barrier Windows Overlooking Town', primaryColor: '#bae6fd', accentColor: '#d4af37', count: 6 },
      { wall: 'West', kind: 'window_row', label: '12-Foot Safety Barrier Windows Overlooking Town', primaryColor: '#bae6fd', accentColor: '#d4af37', count: 6 },
      { wall: 'North', kind: 'archway', label: 'Trench Hallway Portal', primaryColor: '#2563eb' },
      { wall: 'South', kind: 'door', label: 'Music Room Return Door', primaryColor: '#1e3a5f', accentColor: '#d4af37' },
    ],
  },
  AdventureHouseTrenchHallway: {
    id: 'AdventureHouseTrenchHallway',
    name: 'Adventure House Trench Hallway',
    manor: 'Adventure House',
    ceilingHeightFeet: 18,
    floorPattern: 'checkered_white_green',
    floorPrimaryColor: '#ffffff',
    floorSecondaryColor: '#22c55e',
    wallColorDay: '#2563eb',
    wallColorNight: '#172554',
    trimColor: '#ffffff',
    lighting: {
      ambientDay: '#3b82f6',
      ambientNight: '#172554',
      ceilingColorDay: '#1d4ed8',
      ceilingColorNight: '#0f172a',
      lampCount: 6,
      lampColors: ['#ffffff'],
      skylightCount: 24,
    },
    features: [
      { wall: 'North', kind: 'archway', label: 'Exit to Adventure Path', primaryColor: '#22c55e' },
      { wall: 'South', kind: 'archway', label: 'Return to Bridge Hallway', primaryColor: '#ffffff' },
    ],
  },
};

/**
 * ADVENTURE HOUSE RENDERER
 * Distinct scientific 3-D perspective rendering for all 7 rooms of the Adventure House.
 */
export function drawAdventureHouse(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number
) {
  const spec =
    ADVENTURE_HOUSE_3D_SPECS[state.area] || ADVENTURE_HOUSE_3D_SPECS.AdventureHouseFoyer;
  renderManor3DScene(ctx, width, height, state, time, spec);
}

/**
 * ADVENTURE HOUSE AMBIENT SOUNDS
 * Synthesizes a gentle resonant indoor room tone suited to the Adventure House acoustics.
 */
export function playHouseAmbient(ctx: AudioContext) {
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(196, ctx.currentTime);
    gain.gain.setValueAtTime(0.008, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0005, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.52);
  } catch {
    // Ignore if AudioContext is locked
  }
}
