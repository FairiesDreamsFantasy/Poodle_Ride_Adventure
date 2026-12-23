/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Scientific 3D Audio Spatial Panner General Core
 * High-precision listener head-orientation spatial vector projection,
 * distance attenuation models, and binaural HRTF / EqualPower spatial panning.
 */

export interface SpatialPannerConfig {
  panningModel?: PanningModelType;
  distanceModel?: DistanceModelType;
  refDistance?: number;
  maxDistance?: number;
  rolloffFactor?: number;
  coneInnerAngle?: number;
  coneOuterAngle?: number;
  coneOuterGain?: number;
}

/**
 * Canonical front-center listener-relative coordinate in Web Audio right-handed space
 * (listener at origin facing -Z, up +Y, right +X). Evaluates to azimuth 0 rad ->
 * exact equal-power stereo balance (L = cos(pi/4) = 0.7071, R = sin(pi/4) = 0.7071).
 */
export const SPATIAL_LISTENER_CENTER: readonly [number, number, number] = [0, 0, -1] as const;

/**
 * Single source of truth for spatial panner node configuration across desktop and iPadOS WebKit.
 * Guarantees maxDistance > refDistance to prevent IEEE 754 0/0 = NaN gain in DistanceEffect::linearGain.
 */
export const CANONICAL_PANNER_CONFIG: Required<SpatialPannerConfig> = {
  panningModel: 'equalpower',
  distanceModel: 'linear',
  refDistance: 1,
  maxDistance: 10000,
  rolloffFactor: 0,
  coneInnerAngle: 360,
  coneOuterAngle: 360,
  coneOuterGain: 0,
};

/**
 * Sanitizes listener-relative coordinates for Web Audio PannerNode:
 * - Replaces non-finite values with 0.
 * - Eliminates both origin (0,0,0) and overhead (0,y,0) azimuth singularities by anchoring
 *   z = -1 whenever lateral offset x === 0 and depth z === 0, ensuring exact L+R center balance.
 */
export function sanitizePanCoordinates(
  x: number,
  y: number,
  z: number
): { panX: number; panY: number; panZ: number } {
  const safeX = Number.isFinite(x) ? x : 0;
  const safeY = Number.isFinite(y) ? y : 0;
  const rawZ = Number.isFinite(z) ? z : 0;
  const safeZ = safeX === 0 && rawZ === 0 ? SPATIAL_LISTENER_CENTER[2] : rawZ;
  return { panX: safeX, panY: safeY, panZ: safeZ };
}

/**
 * Computes exact equal-power stereo channel gains (L, R) for a listener-relative (panX, panZ).
 * Satisfies constant-power invariant L^2 + R^2 === 1 across all azimuths.
 */
export function computeEqualPowerStereoGains(panX: number, panZ: number): { left: number; right: number; azimuthRad: number } {
  const { panX: sx, panZ: sz } = sanitizePanCoordinates(panX, 0, panZ);
  // Azimuth in [-pi/2, +pi/2] for equal-power front-hemisphere stereo panning
  const azimuthRad = Math.atan2(sx, Math.abs(sz) < 1e-9 && sx === 0 ? 1 : -sz);
  const clampedAz = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, Math.asin(Math.max(-1, Math.min(1, sx / Math.max(1e-9, Math.hypot(sx, sz)))))));
  const norm = (clampedAz + Math.PI / 2) / Math.PI; // 0 = hard left, 0.5 = center, 1 = hard right
  return {
    left: Math.cos(norm * (Math.PI / 2)),
    right: Math.sin(norm * (Math.PI / 2)),
    azimuthRad,
  };
}

/**
 * Projects a 2D game-world coordinate (North = +Y at 0 deg, East = +X at 90 deg, South = -Y at 180 deg)
 * into Web Audio right-handed listener-relative coordinates (Right = +X, Up = +Y, Forward = -Z).
 */
export function calculateWorldToListenerPan(
  worldX: number,
  worldY: number,
  worldZ: number,
  listenerX: number,
  listenerY: number,
  listenerRotationDeg: number
): { panX: number; panY: number; panZ: number; distance: number } {
  const safeWX = Number.isFinite(worldX) ? worldX : 0;
  const safeWY = Number.isFinite(worldY) ? worldY : 0;
  const safeWZ = Number.isFinite(worldZ) ? worldZ : 0;
  const safeLX = Number.isFinite(listenerX) ? listenerX : 0;
  const safeLY = Number.isFinite(listenerY) ? listenerY : 0;
  const safeRotRad = Number.isFinite(listenerRotationDeg) ? (listenerRotationDeg * Math.PI) / 180 : 0;

  const dx = safeWX - safeLX;
  const dy = safeWY - safeLY;
  const distance = Math.hypot(dx, dy, safeWZ);

  // Co-located sources (mounted rider/poodle, underfoot interaction) always center cleanly L+R
  if (distance < 1e-6) {
    return {
      panX: SPATIAL_LISTENER_CENTER[0],
      panY: SPATIAL_LISTENER_CENTER[1],
      panZ: SPATIAL_LISTENER_CENTER[2],
      distance: 0,
    };
  }

  // Forward basis f = (sin θ, cos θ), Right basis r = (cos θ, -sin θ)
  const cos = Math.cos(safeRotRad);
  const sin = Math.sin(safeRotRad);
  const panX = dx * cos - dy * sin;
  const panZ = -(dx * sin + dy * cos);

  const sanitized = sanitizePanCoordinates(panX, safeWZ, panZ);
  return { ...sanitized, distance };
}

/**
 * Standard 3D spatial audio listener head-orientation vector calculations (Y-up frame).
 */
export function calculateSpatialPanVector(
  sourceX: number,
  sourceY: number,
  sourceZ: number,
  listenerX: number,
  listenerY: number,
  listenerZ: number,
  rotationAngleRad: number
): { panX: number; panY: number; panZ: number; distance: number } {
  const dx = (Number.isFinite(sourceX) ? sourceX : 0) - (Number.isFinite(listenerX) ? listenerX : 0);
  const dy = (Number.isFinite(sourceY) ? sourceY : 0) - (Number.isFinite(listenerY) ? listenerY : 0);
  const dz = (Number.isFinite(sourceZ) ? sourceZ : 0) - (Number.isFinite(listenerZ) ? listenerZ : 0);

  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (distance < 1e-6) {
    return {
      panX: SPATIAL_LISTENER_CENTER[0],
      panY: SPATIAL_LISTENER_CENTER[1],
      panZ: SPATIAL_LISTENER_CENTER[2],
      distance: 0,
    };
  }

  const safeRad = Number.isFinite(rotationAngleRad) ? rotationAngleRad : 0;
  const cos = Math.cos(-safeRad);
  const sin = Math.sin(-safeRad);

  const rawPanX = dx * cos - dz * sin;
  const rawPanZ = dx * sin + dz * cos;
  const sanitized = sanitizePanCoordinates(rawPanX, dy, rawPanZ);

  return { ...sanitized, distance };
}

/**
 * Scientific Spatial Audio Panner Node Wrapper
 */
export class ScientificSpatialPanner {
  private ctx: AudioContext;
  private pannerNode: PannerNode;
  private inputNode: GainNode;
  private outputNode: GainNode;

  constructor(ctx: AudioContext, config?: SpatialPannerConfig) {
    this.ctx = ctx;
    this.inputNode = ctx.createGain();
    this.outputNode = ctx.createGain();

    this.pannerNode = ctx.createPanner();
    this.pannerNode.panningModel = config?.panningModel ?? CANONICAL_PANNER_CONFIG.panningModel;
    this.pannerNode.distanceModel = config?.distanceModel ?? CANONICAL_PANNER_CONFIG.distanceModel;
    this.pannerNode.refDistance = config?.refDistance ?? CANONICAL_PANNER_CONFIG.refDistance;
    this.pannerNode.maxDistance = config?.maxDistance ?? CANONICAL_PANNER_CONFIG.maxDistance;
    this.pannerNode.rolloffFactor = config?.rolloffFactor ?? CANONICAL_PANNER_CONFIG.rolloffFactor;
    this.pannerNode.coneInnerAngle = config?.coneInnerAngle ?? CANONICAL_PANNER_CONFIG.coneInnerAngle;
    this.pannerNode.coneOuterAngle = config?.coneOuterAngle ?? CANONICAL_PANNER_CONFIG.coneOuterAngle;
    this.pannerNode.coneOuterGain = config?.coneOuterGain ?? CANONICAL_PANNER_CONFIG.coneOuterGain;

    this.inputNode.connect(this.pannerNode);
    this.pannerNode.connect(this.outputNode);
  }

  /**
   * Sets the sanitized listener-relative 3D position of the sound source
   */
  public setPosition(x: number, y: number, z: number) {
    const { panX, panY, panZ } = sanitizePanCoordinates(x, y, z);
    const now = Number.isFinite(this.ctx.currentTime) ? this.ctx.currentTime : 0;
    if (this.pannerNode.positionX) {
      this.pannerNode.positionX.setValueAtTime(panX, now);
      this.pannerNode.positionY.setValueAtTime(panY, now);
      this.pannerNode.positionZ.setValueAtTime(panZ, now);
    } else {
      (this.pannerNode as any).setPosition(panX, panY, panZ);
    }
  }

  /**
   * Sets the 3D orientation of the sound cone
   */
  public setOrientation(x: number, y: number, z: number) {
    const now = Number.isFinite(this.ctx.currentTime) ? this.ctx.currentTime : 0;
    if (this.pannerNode.orientationX) {
      this.pannerNode.orientationX.setValueAtTime(x, now);
      this.pannerNode.orientationY.setValueAtTime(y, now);
      this.pannerNode.orientationZ.setValueAtTime(z, now);
    } else {
      (this.pannerNode as any).setOrientation(x, y, z);
    }
  }

  public getInput(): GainNode {
    return this.inputNode;
  }

  public getOutput(): GainNode {
    return this.outputNode;
  }

  public connect(destination: AudioNode): AudioNode {
    return this.outputNode.connect(destination);
  }

  public disconnect() {
    this.outputNode.disconnect();
  }
}
