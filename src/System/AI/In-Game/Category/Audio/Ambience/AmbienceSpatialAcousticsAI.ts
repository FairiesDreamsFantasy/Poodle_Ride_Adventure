/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Audio/Ambience/AmbienceSpatialAcousticsAI.ts
 *
 * Scientific 3-D Listener-Relative Spatial Acoustics Engine.
 * Unifies inverse-distance attenuation, heading-relative stereo panning
 * (Web Audio +X right, -Z forward, +Z behind), directional head-shadow
 * low-pass occlusion, and doorway acoustic boosts for BOTH:
 *  - North of Rasta-Manor (Street, Sidewalk, Front Porch, North-facing rooms)
 *  - South of Rasta-Manor (Garden Wind Chimes, Back Porch, Meditation Wing)
 */

import { GameState } from '@/src/System/Engine/Core/Types/GameState';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';

export interface DirectionalEmitterProfile {
  /** Cardinal edge anchor: 'North' places emitter at height + offsetY, 'South' at offsetY (<= 0). */
  readonly anchor: 'North' | 'South';
  /** Signed distance beyond the anchored boundary (feet). */
  readonly boundaryOffsetY: number;
  readonly baseVolume: number;
  readonly minVolume: number;
  readonly refDistance: number;
  readonly openFilterHz?: number;
  readonly occludedFilterHz?: number;
  readonly doorwayBoostVolume?: number;
  readonly constantField?: boolean;
}

export interface SpatialEmitterSolution {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly volume: number;
  readonly filterFreq: number;
  readonly distance: number;
}

const DIRECTION_YAW_DEG: Readonly<Record<string, number>> = {
  North: 0,
  Northeast: 45,
  East: 90,
  Southeast: 135,
  South: 180,
  Southwest: 225,
  West: 270,
  Northwest: 315,
};

/**
 * Resolves the listener's continuous yaw in radians (0 = North, +PI/2 = East, PI = South).
 */
export function resolveListenerYawRadians(gameState: Pick<GameState, 'rotation' | 'direction'>): number {
  const yawDeg = Number.isFinite(gameState.rotation)
    ? gameState.rotation
    : (DIRECTION_YAW_DEG[gameState.direction] ?? 0);
  return (yawDeg * Math.PI) / 180;
}

/**
 * Computes true 3-D listener-relative pan (x, y, z), inverse-distance volume,
 * and cosine-interpolated directional low-pass occlusion frequency for any
 * cardinal acoustic emitter.
 */
export function computeDirectionalEmitterSpatialParams(
  gameState: GameState,
  profile: DirectionalEmitterProfile
): SpatialEmitterSolution {
  const { area, gridX, gridY } = gameState;
  const dims = PlaceResolverGeneralEngine.getDimensions(area);
  const sourceX = dims.width * 0.5;
  const sourceY =
    profile.anchor === 'North'
      ? dims.height + profile.boundaryOffsetY
      : profile.boundaryOffsetY;

  const dx = sourceX - gridX;
  const dy = sourceY - gridY;
  const distance = Math.hypot(dx, dy);

  const theta = resolveListenerYawRadians(gameState);
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);

  // Project world-space vector (+X East, +Y North) onto listener-local basis (right, forward)
  const localRight = dx * cosT - dy * sinT;
  const localForward = dx * sinT + dy * cosT;
  const norm = Math.max(1, distance);
  const panX = Math.max(-1, Math.min(1, localRight / norm));
  const panZ = Math.max(-1, Math.min(1, -localForward / norm));

  const doorHalfWidth = 10;
  const atCentralDoor = Math.abs(gridX - sourceX) <= doorHalfWidth;
  const effectiveBase =
    profile.doorwayBoostVolume !== undefined && atCentralDoor
      ? profile.doorwayBoostVolume
      : profile.baseVolume;

  const volume = profile.constantField
    ? effectiveBase
    : Math.max(profile.minVolume, effectiveBase / (1 + distance / Math.max(1, profile.refDistance)));

  // Smooth cosine directional occlusion filter: facing toward emitter = openFilterHz; facing away = occludedFilterHz
  const openHz = profile.openFilterHz ?? 400;
  const occludedHz = profile.occludedFilterHz ?? openHz;
  // alignment in [-1, 1]: +1 directly facing emitter, -1 facing directly away
  const facingAlignment = Math.max(-1, Math.min(1, localForward / norm));
  const blend = (facingAlignment + 1) * 0.5;
  const filterFreq = Math.round(occludedHz + (openHz - occludedHz) * blend);

  return { x: panX, y: 0, z: panZ, volume, filterFreq, distance };
}
