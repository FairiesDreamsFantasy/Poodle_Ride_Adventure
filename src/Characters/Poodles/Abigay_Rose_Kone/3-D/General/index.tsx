/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * 3-D Spherical Geometry Calibration for Abigay Rose Kone
 * Protected physical proportions mapped to 3-D space.
 */

export interface Point3DSpec {
  x: number;
  y: number;
  z: number;
}

export interface Sphere3DSpec {
  id: string;
  center: Point3DSpec;
  radius: number;
  baseColor: string;
  highlightColor: string;
}

export const ABIGAY_3D_CALIBRATION = {
  shoulderHeightFeet: 5.5,
  totalHeightFeet: 9.0,
  tiaraHeightFeet: 10.0,
  bodyWidthInches: 56,
  tailLengthFeet: 3.5,
  fov: 800,
  gallopCycleMs: 400,
  headStabilityLocked: true,
} as const;

export const ABIGAY_3D_SPHERE_MAP: Sphere3DSpec[] = [
  { id: 'chest', center: { x: 0, y: 100, z: 80 }, radius: 110, baseColor: '#d0d0d0', highlightColor: '#ffffff' },
  { id: 'torso_rear', center: { x: 0, y: 80, z: -80 }, radius: 120, baseColor: '#e0e0e0', highlightColor: '#ffffff' },
  { id: 'head', center: { x: 0, y: -120, z: -150 }, radius: 95, baseColor: '#f0f0f0', highlightColor: '#ffffff' },
  { id: 'ear_left', center: { x: -100, y: -100, z: -140 }, radius: 50, baseColor: '#f5f5f5', highlightColor: '#ffffff' },
  { id: 'ear_right', center: { x: 100, y: -100, z: -140 }, radius: 50, baseColor: '#f5f5f5', highlightColor: '#ffffff' },
  { id: 'tail_ball_tip', center: { x: 0, y: 50, z: 220 }, radius: 38, baseColor: '#e0e0e0', highlightColor: '#ffffff' },
];
