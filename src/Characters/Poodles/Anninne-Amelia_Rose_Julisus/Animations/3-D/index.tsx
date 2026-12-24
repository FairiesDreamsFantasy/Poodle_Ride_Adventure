/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { DiagnosticManager } from '@/src/System/Diagnostics/DiagnosticManager';
import { ANNINNE_AMELIA_3D_CALIBRATION } from '@/src/Characters/Poodles/Anninne-Amelia_Rose_Julisus/3-D/General';
import { getCachedLocalRadialGradient } from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';

/**
 * POODLE 3-D RENDERER
 * Advanced 3-D spherical projection rendering for Anninne-Amelia Rose Julisus.
 */

let lastLogTime = 0;
const LOG_INTERVAL = 5000;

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

const { coatPalette } = ANNINNE_AMELIA_3D_CALIBRATION;
const TAIL_RAD = (ANNINNE_AMELIA_3D_CALIBRATION.tailAngleDegrees * Math.PI) / 180;
const TAIL_BASE_Y = -Math.sin(TAIL_RAD) * 65;
const TAIL_Z = 180 + Math.cos(TAIL_RAD) * 55;

const ANNINNE_SPHERES: MutableSphere3D[] = [
  // Chest (massive 6' shoulder frame)
  { x: 0, y: 95, z: 80, radius: 118, rotX: 0, rotZ: 80, gradKey: `anninne3d|${coatPalette.highlight}|${coatPalette.mid}`, stops: [[0, coatPalette.highlight], [1, coatPalette.mid]] },
  // Rear torso sphere
  { x: 0, y: 78, z: -85, radius: 126, rotX: 0, rotZ: -85, gradKey: `anninne3d|${coatPalette.highlight}|${coatPalette.shadow}`, stops: [[0, coatPalette.highlight], [1, coatPalette.shadow]] },
  // Perched head (head stability: locked to poodleYOffset only, long wavy red-orange crown, no external ears)
  { x: 0, y: -135, z: -145, radius: 96, rotX: 0, rotZ: -145, gradKey: `anninne3d|${coatPalette.highlight}|${coatPalette.mid}`, stops: [[0, coatPalette.highlight], [1, coatPalette.mid]] },
  // Glossy tan inner face / snout contour
  { x: 0, y: -125, z: -225, radius: 56, rotX: 0, rotZ: -225, gradKey: `anninne3d|#e8b892|${coatPalette.skinTan}`, stops: [[0, '#e8b892'], [1, coatPalette.skinTan]] },
  // Golden tiara vertical diamond gem projection
  { x: 0, y: -235, z: -150, radius: 20, rotX: 0, rotZ: -150, gradKey: `anninne3d|#fff8c9|${coatPalette.tiaraGold}`, stops: [[0, '#fff8c9'], [1, coatPalette.tiaraGold]] },
  // Enlarged 45-degree angled tail ball tip
  { x: 0, y: 40, z: TAIL_Z, radius: 44, rotX: 0, rotZ: TAIL_Z, gradKey: `anninne3d|${coatPalette.highlight}|${coatPalette.mid}`, stops: [[0, coatPalette.highlight], [1, coatPalette.mid]] },
];

const SORTED_ORDER: number[] = [0, 1, 2, 3, 4, 5];

export function drawAnninneAmelia3D(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number = 0,
  angleY: number = 0
) {
  const breathing = Math.sin(time * 2.5) * 3;
  // Standardized 400ms (2.5 Hz -> ~15.708 rad/s) gallop bounce
  const gallopTime = (time * 1000) % 400;
  const gallopBounce = Math.sin((gallopTime / 400) * Math.PI) * 4.5;
  const tailYOffset = TAIL_BASE_Y + Math.sin(time * 4.5) * 8;

  ANNINNE_SPHERES[0].y = 95 + gallopBounce;
  ANNINNE_SPHERES[0].radius = 118 + breathing;
  ANNINNE_SPHERES[1].y = 78 + gallopBounce;
  ANNINNE_SPHERES[1].radius = 126 + breathing * 1.15;
  ANNINNE_SPHERES[2].y = -135 + gallopBounce;
  ANNINNE_SPHERES[3].y = -125 + gallopBounce;
  ANNINNE_SPHERES[4].y = -235 + gallopBounce;
  ANNINNE_SPHERES[5].y = 40 + gallopBounce + tailYOffset;

  const cos = Math.cos(angleY);
  const sin = Math.sin(angleY);
  const count = ANNINNE_SPHERES.length;

  for (let i = 0; i < count; i++) {
    const s = ANNINNE_SPHERES[i];
    s.rotX = s.x * cos - s.z * sin;
    s.rotZ = s.x * sin + s.z * cos;
    SORTED_ORDER[i] = i;
  }

  for (let i = 1; i < count; i++) {
    const idx = SORTED_ORDER[i];
    const zVal = ANNINNE_SPHERES[idx].rotZ;
    let j = i - 1;
    while (j >= 0 && ANNINNE_SPHERES[SORTED_ORDER[j]].rotZ < zVal) {
      SORTED_ORDER[j + 1] = SORTED_ORDER[j];
      j--;
    }
    SORTED_ORDER[j + 1] = idx;
  }

  const now = Date.now();
  if (now - lastLogTime > LOG_INTERVAL) {
    DiagnosticManager.logGraphics(
      'AnninneAmelia3DRenderer',
      `Rendering Anninne-Amelia 3-D. Angle: ${angleY.toFixed(1)}`
    );
    lastLogTime = now;
  }

  const fov = ANNINNE_AMELIA_3D_CALIBRATION.fov;
  const halfW = width * 0.5;
  const halfH = height * 0.5;

  for (let i = 0; i < count; i++) {
    const sphere = ANNINNE_SPHERES[SORTED_ORDER[i]];
    const scale = fov / (fov + sphere.rotZ);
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
