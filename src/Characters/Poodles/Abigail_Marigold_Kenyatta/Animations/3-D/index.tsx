/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { DiagnosticManager } from '@/src/System/Diagnostics/DiagnosticManager';
import { getCachedLocalRadialGradient } from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';

/**
 * POODLE 3-D RENDERER
 * Advanced 3-D spherical projection rendering for Abigail Marigold Kenyatta.
 */

let lastLogTime = 0;
const LOG_INTERVAL = 5000;
const FOV = 800;

interface MutableSphere3D {
  x: number;
  y: number;
  z: number;
  radius: number;
  rotX: number;
  rotZ: number;
  gradKey: string;
  stops: readonly [readonly [number, string], readonly [number, string]];
}

export const ABIGAIL_3D_CALIBRATION = {
  shoulderHeightFeet: 5.25, // 5 feet 3 inches
  lengthFeet: 7.0,
  tailLengthFeet: 3.0,
  gallopCycleMs: 300,
  headStabilityLocked: true,
} as const;

const ABIGAIL_SPHERES: MutableSphere3D[] = [
  // Slender athletic front torso
  { x: 0, y: 98, z: 75, radius: 106, rotX: 0, rotZ: 75, gradKey: 'abigail3d|#fffaf0|#f5deb3', stops: [[0, '#fffaf0'], [1, '#f5deb3']] },
  // Rear torso
  { x: 0, y: 82, z: -78, radius: 112, rotX: 0, rotZ: -78, gradKey: 'abigail3d|#fffaf0|#edd7ad', stops: [[0, '#fffaf0'], [1, '#edd7ad']] },
  // Slender athletic head form
  { x: 0, y: -115, z: -145, radius: 88, rotX: 0, rotZ: -145, gradKey: 'abigail3d|#fffaf0|#faf0e6', stops: [[0, '#fffaf0'], [1, '#faf0e6']] },
  // Long flowing waves
  { x: -86, y: -95, z: -135, radius: 44, rotX: -86, rotZ: -135, gradKey: 'abigail3d|#fffaf0|#fdf5e6', stops: [[0, '#fffaf0'], [1, '#fdf5e6']] },
  { x: 86, y: -95, z: -135, radius: 44, rotX: 86, rotZ: -135, gradKey: 'abigail3d|#fffaf0|#fdf5e6', stops: [[0, '#fffaf0'], [1, '#fdf5e6']] },
  // Rose-gold floral tiara center pink gem
  { x: 0, y: -206, z: -148, radius: 16, rotX: 0, rotZ: -148, gradKey: 'abigail3d|#ffffff|#ff69b4', stops: [[0, '#ffffff'], [1, '#ff69b4']] },
  // Tail pom
  { x: 0, y: 52, z: 208, radius: 34, rotX: 0, rotZ: 208, gradKey: 'abigail3d|#fffaf0|#f5deb3', stops: [[0, '#fffaf0'], [1, '#f5deb3']] },
];

const SORTED_ORDER: number[] = [0, 1, 2, 3, 4, 5, 6];

export function drawAbigail3D(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number = 0,
  angleY: number = 0
) {
  const breathing = Math.sin(time * 3.5) * 3;
  // Standardization "AA" 300ms 1-2-3 gallop cycle
  const gallopTime = (time * 1000) % 300;
  const gallopBounce = Math.sin((gallopTime / 300) * Math.PI) * 4;

  ABIGAIL_SPHERES[0].y = 98 + gallopBounce;
  ABIGAIL_SPHERES[0].radius = 106 + breathing;
  ABIGAIL_SPHERES[1].y = 82 + gallopBounce;
  ABIGAIL_SPHERES[1].radius = 112 + breathing * 1.1;
  ABIGAIL_SPHERES[2].y = -115 + gallopBounce;
  ABIGAIL_SPHERES[3].y = -95 + gallopBounce;
  ABIGAIL_SPHERES[4].y = -95 + gallopBounce;
  ABIGAIL_SPHERES[5].y = -206 + gallopBounce;
  ABIGAIL_SPHERES[6].y = 52 + gallopBounce + Math.sin(time * 6) * 14;

  const cos = Math.cos(angleY);
  const sin = Math.sin(angleY);
  const count = ABIGAIL_SPHERES.length;

  for (let i = 0; i < count; i++) {
    const s = ABIGAIL_SPHERES[i];
    s.rotX = s.x * cos - s.z * sin;
    s.rotZ = s.x * sin + s.z * cos;
    SORTED_ORDER[i] = i;
  }

  for (let i = 1; i < count; i++) {
    const idx = SORTED_ORDER[i];
    const zVal = ABIGAIL_SPHERES[idx].rotZ;
    let j = i - 1;
    while (j >= 0 && ABIGAIL_SPHERES[SORTED_ORDER[j]].rotZ < zVal) {
      SORTED_ORDER[j + 1] = SORTED_ORDER[j];
      j--;
    }
    SORTED_ORDER[j + 1] = idx;
  }

  const now = Date.now();
  if (now - lastLogTime > LOG_INTERVAL) {
    DiagnosticManager.logGraphics(
      'Abigail3DRenderer',
      `Rendering Abigail 3-D. Angle: ${angleY.toFixed(1)}`
    );
    lastLogTime = now;
  }

  const halfW = width * 0.5;
  const halfH = height * 0.5;

  for (let i = 0; i < count; i++) {
    const sphere = ABIGAIL_SPHERES[SORTED_ORDER[i]];
    const scale = FOV / (FOV + sphere.rotZ);
    const projRadius = sphere.radius * scale;
    if (projRadius <= 0) continue;

    const projX = halfW + sphere.rotX * scale;
    const projY = halfH + sphere.y * scale;
    const unitScale = projRadius * 0.01;

    const grad = getCachedLocalRadialGradient(
      ctx,
      sphere.gradKey,
      -30, -30, 10,
      0, 0, 100,
      sphere.stops
    );

    ctx.save();
    ctx.translate(projX, projY);
    ctx.scale(unitScale, unitScale);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 100, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
