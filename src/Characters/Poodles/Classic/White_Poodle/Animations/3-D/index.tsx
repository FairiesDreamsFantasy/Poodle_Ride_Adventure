/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { getCachedLocalRadialGradient } from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';

export const THREE_D_RENDERER = "Classic White Poodle 3D";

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

const CLASSIC_SPHERES: MutableSphere3D[] = [
  { x: 0, y: 92, z: 72, radius: 96, rotX: 0, rotZ: 72, gradKey: 'classic3d|#ffffff|#ececf5', stops: [[0, '#ffffff'], [1, '#ececf5']] },
  { x: 0, y: 74, z: -72, radius: 102, rotX: 0, rotZ: -72, gradKey: 'classic3d|#ffffff|#f0f0f8', stops: [[0, '#ffffff'], [1, '#f0f0f8']] },
  { x: 0, y: -108, z: -132, radius: 80, rotX: 0, rotZ: -132, gradKey: 'classic3d|#ffffff|#ffffff', stops: [[0, '#ffffff'], [1, '#ffffff']] },
  { x: -84, y: -88, z: -124, radius: 42, rotX: -84, rotZ: -124, gradKey: 'classic3d|#ffffff|#f8f8ff', stops: [[0, '#ffffff'], [1, '#f8f8ff']] },
  { x: 84, y: -88, z: -124, radius: 42, rotX: 84, rotZ: -124, gradKey: 'classic3d|#ffffff|#f8f8ff', stops: [[0, '#ffffff'], [1, '#f8f8ff']] },
  { x: 0, y: -195, z: -135, radius: 14, rotX: 0, rotZ: -135, gradKey: 'classic3d|#ffffff|#ff1493', stops: [[0, '#ffffff'], [1, '#ff1493']] }, // Heart gem
  { x: 0, y: 42, z: 185, radius: 32, rotX: 0, rotZ: 185, gradKey: 'classic3d|#ffffff|#ffffff', stops: [[0, '#ffffff'], [1, '#ffffff']] },
];

const SORTED_ORDER: number[] = [0, 1, 2, 3, 4, 5, 6];

/**
 * Classic White Poodle: 3-D Spherical Projection Renderer
 */
export function drawClassicWhitePoodle3D(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number = 0,
  angleY: number = 0
) {
  const breathing = Math.sin(time * 2.5) * 2.5;
  const gallopBounce = Math.sin(time * 12) * 3.5;

  CLASSIC_SPHERES[0].y = 92 + gallopBounce;
  CLASSIC_SPHERES[0].radius = 96 + breathing;
  CLASSIC_SPHERES[1].y = 74 + gallopBounce;
  CLASSIC_SPHERES[1].radius = 102 + breathing * 1.1;
  CLASSIC_SPHERES[2].y = -108 + gallopBounce;
  CLASSIC_SPHERES[3].y = -88 + gallopBounce;
  CLASSIC_SPHERES[4].y = -88 + gallopBounce;
  CLASSIC_SPHERES[5].y = -195 + gallopBounce;
  CLASSIC_SPHERES[6].y = 42 + gallopBounce + Math.sin(time * 5) * 14;

  const cos = Math.cos(angleY);
  const sin = Math.sin(angleY);
  const count = CLASSIC_SPHERES.length;

  for (let i = 0; i < count; i++) {
    const s = CLASSIC_SPHERES[i];
    s.rotX = s.x * cos - s.z * sin;
    s.rotZ = s.x * sin + s.z * cos;
    SORTED_ORDER[i] = i;
  }

  for (let i = 1; i < count; i++) {
    const idx = SORTED_ORDER[i];
    const zVal = CLASSIC_SPHERES[idx].rotZ;
    let j = i - 1;
    while (j >= 0 && CLASSIC_SPHERES[SORTED_ORDER[j]].rotZ < zVal) {
      SORTED_ORDER[j + 1] = SORTED_ORDER[j];
      j--;
    }
    SORTED_ORDER[j + 1] = idx;
  }

  const halfW = width * 0.5;
  const halfH = height * 0.5;

  for (let i = 0; i < count; i++) {
    const sphere = CLASSIC_SPHERES[SORTED_ORDER[i]];
    const scale = FOV / (FOV + sphere.rotZ);
    const projR = sphere.radius * scale;
    if (projR <= 0) continue;

    const projX = halfW + sphere.rotX * scale;
    const projY = halfH + sphere.y * scale;
    const unitScale = projR * 0.01;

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
