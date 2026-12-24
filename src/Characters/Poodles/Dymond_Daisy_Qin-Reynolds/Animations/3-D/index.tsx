/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { getCachedLocalRadialGradient } from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';

/**
 * POODLE 3-D RENDERER
 * Advanced 3-D spherical projection rendering for Dymond Daisy Qin-Reynolds.
 */

const FOV = 800;
const DYMOND_GRAD_KEY = 'dymond3d|#ffffff|#fffff0';
const DYMOND_GRAD_STOPS: readonly [readonly [number, string], readonly [number, string]] = [
  [0, '#ffffff'],
  [1, '#fffff0'],
];

interface MutableSphere3D {
  x: number;
  y: number;
  z: number;
  radius: number;
  rotX: number;
  rotZ: number;
}

const DYMOND_SPHERES: MutableSphere3D[] = [
  { x: 0, y: 100, z: 80, radius: 110, rotX: 0, rotZ: 80 },
  { x: 0, y: 80, z: -80, radius: 120, rotX: 0, rotZ: -80 },
  { x: 0, y: -120, z: -150, radius: 95, rotX: 0, rotZ: -150 },
  { x: -100, y: -100, z: -140, radius: 50, rotX: -100, rotZ: -140 },
  { x: 100, y: -100, z: -140, radius: 50, rotX: 100, rotZ: -140 },
];

const SORTED_ORDER: number[] = [0, 1, 2, 3, 4];

export function drawDymond3D(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  angleY: number = 0
) {
  const breathing = Math.sin(time * 2.5) * 3;
  const gallopBounce = Math.sin(time * 15.7) * 4;

  DYMOND_SPHERES[0].y = 100 + gallopBounce;
  DYMOND_SPHERES[0].radius = 110 + breathing;
  DYMOND_SPHERES[1].y = 80 + gallopBounce;
  DYMOND_SPHERES[1].radius = 120 + breathing * 1.2;
  DYMOND_SPHERES[2].y = -120 + gallopBounce;
  DYMOND_SPHERES[3].y = -100 + gallopBounce;
  DYMOND_SPHERES[4].y = -100 + gallopBounce;

  const cos = Math.cos(angleY);
  const sin = Math.sin(angleY);
  const count = DYMOND_SPHERES.length;

  for (let i = 0; i < count; i++) {
    const s = DYMOND_SPHERES[i];
    s.rotX = s.x * cos - s.z * sin;
    s.rotZ = s.x * sin + s.z * cos;
    SORTED_ORDER[i] = i;
  }

  for (let i = 1; i < count; i++) {
    const idx = SORTED_ORDER[i];
    const zVal = DYMOND_SPHERES[idx].rotZ;
    let j = i - 1;
    while (j >= 0 && DYMOND_SPHERES[SORTED_ORDER[j]].rotZ < zVal) {
      SORTED_ORDER[j + 1] = SORTED_ORDER[j];
      j--;
    }
    SORTED_ORDER[j + 1] = idx;
  }

  const grad = getCachedLocalRadialGradient(
    ctx,
    DYMOND_GRAD_KEY,
    -30, -30, 10,
    0, 0, 100,
    DYMOND_GRAD_STOPS
  );
  const halfW = width * 0.5;
  const halfH = height * 0.5;

  for (let i = 0; i < count; i++) {
    const sphere = DYMOND_SPHERES[SORTED_ORDER[i]];
    const scale = FOV / (FOV + sphere.rotZ);
    const projRadius = sphere.radius * scale;
    if (projRadius <= 0) continue;

    const projX = halfW + sphere.rotX * scale;
    const projY = halfH + sphere.y * scale;
    const unitScale = projRadius * 0.01;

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
