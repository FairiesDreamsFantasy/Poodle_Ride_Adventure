/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Building_Blocks/World/index.tsx
 *
 * Finalized, Flattened Canonical World Building Blocks Module.
 * Consolidates World Metrics, Cities, City Parts, Climate, CST Clock, Environments,
 * Nature Biomes, Places, Skies, Weather Conditions, and Master World Animation Engine
 * into one unified, bloat-free module while preserving SidewalkRenderer & StreetRenderer.
 */
import React from 'react';
export { drawSidewalk } from './Cities/City_parts/Sidewalk/SidewalkRenderer';
export { drawStreet } from './Cities/City_parts/Street/StreetRenderer';

// ============================================================================
// 1. World Crafted Metrics
// ============================================================================

export const WORLD_CRAFTED_METRICS = {
  gravityConstant: 9.81, // m/s^2
  atmosphereDensity: 1.225, // kg/m^3
  timeScale: 1.0,
};

// ============================================================================
// 2. Clock (Central Standard Time) & Lighting Mode
// ============================================================================

export interface ClockAnimationState {
  secondHandAngle: number;
  minuteHandAngle: number;
  hourHandAngle: number;
}

export const getCSTTime = (): Date => {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  return new Date(utc + 3600000 * -6); // UTC-6
};

export const formatTime = (date: Date): string =>
  date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

export const getLightingMode = (date: Date): 'Day' | 'Dusk' | 'Night' | 'Dawn' => {
  const hour = date.getHours();
  if (hour >= 6 && hour < 18) return 'Day';
  if (hour >= 18 && hour < 21) return 'Dusk';
  if (hour >= 21 || hour < 5) return 'Night';
  return 'Dawn';
};

export function calculateClockAnimation(date: Date): ClockAnimationState {
  const seconds = date.getSeconds() + date.getMilliseconds() / 1000;
  const minutes = date.getMinutes() + seconds / 60;
  const hours = (date.getHours() % 12) + minutes / 60;
  return {
    secondHandAngle: (seconds / 60) * 360,
    minuteHandAngle: (minutes / 60) * 360,
    hourHandAngle: (hours / 12) * 360,
  };
}

// ============================================================================
// 3. Cities, Climate, Environments, Places & Nature
// ============================================================================

export interface CityAnimationState {
  trafficOffset: number;
  lightFlicker: number;
}

export function calculateCityAnimation(timestamp: number, speed: number = 1.0): CityAnimationState {
  const t = (timestamp / 1000) * speed;
  return {
    trafficOffset: (t * 50) % 500,
    lightFlicker: 0.9 + 0.1 * Math.sin(t * 12),
  };
}

export interface ClimateAnimationState {
  heatHazeOffset: number;
  humidityDrift: number;
}

export function calculateClimateAnimation(timestamp: number): ClimateAnimationState {
  const t = timestamp / 1000;
  return {
    heatHazeOffset: Math.sin(t * 3) * 2,
    humidityDrift: Math.cos(t * 0.5) * 5,
  };
}

export interface EnvironmentAnimationState {
  leafSwayOffset: number;
  ambientLightPulse: number;
}

export function calculateEnvironmentAnimation(timestamp: number): EnvironmentAnimationState {
  const t = timestamp / 1000;
  return {
    leafSwayOffset: Math.sin(t * 1.5) * 4,
    ambientLightPulse: 0.98 + 0.02 * Math.cos(t * 0.8),
  };
}

export interface WorldEnvironmentConfig {
  id: string;
  name: string;
  ambientEchoMs: number;
}

export const WORLD_ENVIRONMENTS: WorldEnvironmentConfig[] = [
  { id: 'foyer', name: 'Sky Ramp Foyer', ambientEchoMs: 250 },
  { id: 'garden', name: 'Simulated Garden Area', ambientEchoMs: 120 },
  { id: 'porch', name: 'Grand Porch', ambientEchoMs: 180 },
];

export interface PlaceAnimationState {
  bannerWave: number;
}

export function calculatePlaceAnimation(timestamp: number): PlaceAnimationState {
  const t = timestamp / 1000;
  return { bannerWave: Math.sin(t * 1.8) * 5 };
}

export interface WorldPlace {
  id: string;
  name: string;
  coordinates: { x: number; y: number; z: number };
}

export const WORLD_PLACES: WorldPlace[] = [
  { id: 'foyer_sky_ramp', name: 'Sky Ramp Foyer', coordinates: { x: 0, y: 0, z: 0 } },
  { id: 'dishwasher_room', name: 'Dishwasher Room', coordinates: { x: -100, y: 200, z: 0 } },
  { id: 'tea_room', name: 'Tea Room', coordinates: { x: 200, y: 150, z: 0 } },
];

export interface NatureAnimationState {
  windFlutter: number;
  waterRipplePhase: number;
}

export function calculateNatureAnimation(timestamp: number): NatureAnimationState {
  const t = timestamp / 1000;
  return {
    windFlutter: Math.sin(t * 2.2) * 3 + Math.cos(t * 1.1) * 1.5,
    waterRipplePhase: (t * 2) % (Math.PI * 2),
  };
}

export interface NatureElement {
  id: string;
  name: string;
  category: 'Flora' | 'Fauna' | 'Geology' | 'Hydrology';
}

export const NATURE_ELEMENTS: NatureElement[] = [
  { id: 'rose_bush', name: 'Royal Rose Bush', category: 'Flora' },
  { id: 'marigold_flower', name: 'Marigold Meadow Flower', category: 'Flora' },
  { id: 'stream_rock', name: 'Polished Creek Rock', category: 'Geology' },
];

// ============================================================================
// 4. Skies & Weather Conditions
// ============================================================================

export interface SkyAnimationState {
  sunMoonX: number;
  sunMoonY: number;
  starTwinkleIntensity: number;
}

export function calculateSkyAnimation(timestamp: number, width: number = 800): SkyAnimationState {
  const t = timestamp / 1000;
  const cycle = (t * 0.05) % (Math.PI * 2);
  return {
    sunMoonX: width / 2 + Math.cos(cycle) * (width * 0.4),
    sunMoonY: 150 - Math.sin(cycle) * 100,
    starTwinkleIntensity: 0.7 + 0.3 * Math.sin(t * 5),
  };
}

export const drawSky = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  mode: 'Day' | 'Night' | 'Dusk' | 'Dawn'
) => {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  if (mode === 'Day') {
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(1, '#E0F6FF');
  } else if (mode === 'Night') {
    gradient.addColorStop(0, '#000000');
    gradient.addColorStop(1, '#050505');
  } else if (mode === 'Dusk') {
    gradient.addColorStop(0, '#2C3E50');
    gradient.addColorStop(1, '#FD746C');
  } else {
    gradient.addColorStop(0, '#1A2980');
    gradient.addColorStop(1, '#26D0CE');
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
};

export const drawMoon = (ctx: CanvasRenderingContext2D, x: number, y: number, phase: number) => {
  ctx.fillStyle = '#F4F1C9';
  ctx.beginPath();
  ctx.arc(x, y, 40, 0, Math.PI * 2);
  ctx.fill();
  if (phase > 0) {
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(x + phase * 20, y, 40, 0, Math.PI * 2);
    ctx.fill();
  }
};

export type WeatherConditionId =
  | 'Sunny'
  | 'Cloudy'
  | 'Rain'
  | 'Snow'
  | 'Windy'
  | 'Foggy'
  | 'Warm'
  | 'Hot'
  | 'Mild'
  | 'Cold';

export interface WeatherAnimationState {
  precipitationYOffset: number;
  fogDensity: number;
  glareIntensity: number;
  windGust: number;
}

export function calculateWeatherAnimation(timestamp: number): WeatherAnimationState {
  const t = timestamp / 1000;
  return {
    precipitationYOffset: (t * 300) % 600,
    fogDensity: 0.3 + 0.1 * Math.sin(t * 0.5),
    glareIntensity: 0.8 + 0.2 * Math.sin(timestamp / 2000),
    windGust: 0.5 + 0.5 * Math.sin(t * 1.4),
  };
}

export const WEATHER_CONDITIONS: readonly WeatherConditionId[] = [
  'Sunny',
  'Cloudy',
  'Rain',
  'Snow',
  'Windy',
  'Foggy',
  'Warm',
  'Hot',
  'Mild',
  'Cold',
] as const;

// ============================================================================
// 5. Master World Animation Aggregator & Compact Preview Components
// ============================================================================

export interface ComprehensiveWorldAnimationState {
  city: CityAnimationState;
  climate: ClimateAnimationState;
  clock: ClockAnimationState;
  environment: EnvironmentAnimationState;
  nature: NatureAnimationState;
  place: PlaceAnimationState;
  sky: SkyAnimationState;
  weather: WeatherAnimationState;
}

export function calculateMasterWorldAnimation(
  timestamp: number,
  date: Date = new Date()
): ComprehensiveWorldAnimationState {
  return {
    city: calculateCityAnimation(timestamp),
    climate: calculateClimateAnimation(timestamp),
    clock: calculateClockAnimation(date),
    environment: calculateEnvironmentAnimation(timestamp),
    nature: calculateNatureAnimation(timestamp),
    place: calculatePlaceAnimation(timestamp),
    sky: calculateSkyAnimation(timestamp),
    weather: calculateWeatherAnimation(timestamp),
  };
}

export const GeneralWeatherRenderer: React.FC<{ weatherType?: WeatherConditionId }> = ({
  weatherType = 'Sunny',
}) => (
  <div className="p-3 bg-sky-950/40 border border-sky-800/40 rounded-lg text-sky-100 flex items-center justify-between">
    <div>
      <span className="text-xs text-sky-400 block">Atmospheric Condition</span>
      <span className="font-bold text-sm text-sky-200">{weatherType}</span>
    </div>
    <div className="w-8 h-8 rounded-full bg-sky-900/60 border border-sky-700/50 flex items-center justify-center text-xs font-mono">
      {weatherType[0]}
    </div>
  </div>
);

export const GeneralEnvironmentRenderer: React.FC<{
  environmentName?: string;
  theme?: 'foyer' | 'garden' | 'porch' | 'courtyard';
}> = ({ environmentName = 'Rasta Manor Courtyard', theme = 'courtyard' }) => (
  <div className="p-4 bg-stone-900 border border-stone-800 rounded-lg text-stone-200">
    <div className="flex items-center justify-between mb-2">
      <h4 className="font-semibold text-amber-300 text-sm">{environmentName}</h4>
      <span className="text-xs px-2 py-0.5 bg-amber-950/60 text-amber-400 border border-amber-800/40 rounded capitalize">
        {theme}
      </span>
    </div>
  </div>
);

export const GeneralPlacesRenderer: React.FC<{ placeName?: string; description?: string }> = ({
  placeName = 'Rasta Manor Foyer',
  description = 'A majestic foyer connecting the Sky Ramp to the inner gardens.',
}) => (
  <div className="p-4 bg-amber-950/30 border border-amber-800/40 rounded-lg text-amber-100">
    <h4 className="font-bold text-amber-300 text-sm mb-1">{placeName}</h4>
    <p className="text-xs text-amber-200/80">{description}</p>
  </div>
);

export const GeneralNatureRenderer: React.FC<{ biomeType?: string; density?: 'low' | 'medium' | 'high' }> = ({
  biomeType = 'Meadow Woodland',
  density = 'medium',
}) => (
  <div className="p-4 bg-emerald-950/50 border border-emerald-800/40 rounded-lg text-emerald-100">
    <div className="flex items-center justify-between mb-2">
      <h4 className="font-semibold text-emerald-300 text-sm">{biomeType}</h4>
      <span className="text-xs px-2 py-0.5 bg-emerald-900/60 text-emerald-400 rounded">Density: {density}</span>
    </div>
  </div>
);

export const GeneralSkyRenderer: React.FC<{ mode?: 'Day' | 'Night' | 'Dusk' | 'Dawn'; width?: number; height?: number }> = ({
  mode = 'Day',
  width = 400,
  height = 200,
}) => {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawSky(ctx, width, height, mode);
    if (mode === 'Night' || mode === 'Dusk') drawMoon(ctx, width - 60, 60, 0.2);
  }, [mode, width, height]);
  return <canvas ref={canvasRef} width={width} height={height} className="rounded block" />;
};
