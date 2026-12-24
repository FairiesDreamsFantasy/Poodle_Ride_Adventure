/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { DiagnosticManager } from '@/src/System/Diagnostics/DiagnosticManager';
import { getCachedLocalRadialGradient } from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';

/**
 * POODLE 3-D RENDERER
 * Advanced 3-D spherical projection rendering for Abigay Rose Kone.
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

const ABIGAY_SPHERES: MutableSphere3D[] = [
  { x: 0, y: 100, z: 80, radius: 110, rotX: 0, rotZ: 80, gradKey: 'abigay3d|#ffffff|#d0d0d0', stops: [[0, '#ffffff'], [1, '#d0d0d0']] },
  { x: 0, y: 80, z: -80, radius: 120, rotX: 0, rotZ: -80, gradKey: 'abigay3d|#ffffff|#e0e0e0', stops: [[0, '#ffffff'], [1, '#e0e0e0']] },
  { x: 0, y: -120, z: -150, radius: 95, rotX: 0, rotZ: -150, gradKey: 'abigay3d|#ffffff|#f0f0f0', stops: [[0, '#ffffff'], [1, '#f0f0f0']] },
  { x: -100, y: -100, z: -140, radius: 50, rotX: -100, rotZ: -140, gradKey: 'abigay3d|#ffffff|#f5f5f5', stops: [[0, '#ffffff'], [1, '#f5f5f5']] },
  { x: 100, y: -100, z: -140, radius: 50, rotX: 100, rotZ: -140, gradKey: 'abigay3d|#ffffff|#f5f5f5', stops: [[0, '#ffffff'], [1, '#f5f5f5']] },
  { x: 0, y: 50, z: 220, radius: 38, rotX: 0, rotZ: 220, gradKey: 'abigay3d|#ffffff|#e0e0e0', stops: [[0, '#ffffff'], [1, '#e0e0e0']] },
];

const SORTED_ORDER: number[] = [0, 1, 2, 3, 4, 5];

export function drawPoodle3D(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  angleY: number = 0
) {
  const breathing = Math.sin(time * 2.5) * 3;
  const gallopBounce = Math.sin(time * 15.7) * 4;

  ABIGAY_SPHERES[0].y = 100 + gallopBounce;
  ABIGAY_SPHERES[0].radius = 110 + breathing;
  ABIGAY_SPHERES[1].y = 80 + gallopBounce;
  ABIGAY_SPHERES[1].radius = 120 + breathing * 1.2;
  ABIGAY_SPHERES[2].y = -120 + gallopBounce;
  ABIGAY_SPHERES[3].y = -100 + gallopBounce;
  ABIGAY_SPHERES[4].y = -100 + gallopBounce;
  ABIGAY_SPHERES[5].y = 50 + gallopBounce + Math.sin(time * 5) * 20;

  const cos = Math.cos(angleY);
  const sin = Math.sin(angleY);
  const count = ABIGAY_SPHERES.length;

  for (let i = 0; i < count; i++) {
    const s = ABIGAY_SPHERES[i];
    s.rotX = s.x * cos - s.z * sin;
    s.rotZ = s.x * sin + s.z * cos;
    SORTED_ORDER[i] = i;
  }

  // Zero-allocation insertion sort (descending rotZ: back-to-front painter's order)
  for (let i = 1; i < count; i++) {
    const idx = SORTED_ORDER[i];
    const zVal = ABIGAY_SPHERES[idx].rotZ;
    let j = i - 1;
    while (j >= 0 && ABIGAY_SPHERES[SORTED_ORDER[j]].rotZ < zVal) {
      SORTED_ORDER[j + 1] = SORTED_ORDER[j];
      j--;
    }
    SORTED_ORDER[j + 1] = idx;
  }

  const now = Date.now();
  if (now - lastLogTime > LOG_INTERVAL) {
    DiagnosticManager.logGraphics('Poodle3DRenderer', `Rendering Abigay 3-D. Angle: ${angleY.toFixed(1)}`);
    lastLogTime = now;
  }

  const halfW = width * 0.5;
  const halfH = height * 0.5;

  for (let i = 0; i < count; i++) {
    const sphere = ABIGAY_SPHERES[SORTED_ORDER[i]];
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
