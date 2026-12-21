/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { DiagnosticManager } from '@/src/System/Diagnostics/DiagnosticManager';
import { ANNINNE_AMELIA_3D_CALIBRATION } from '@/src/Characters/Poodles/Anninne-Amelia_Rose_Julisus/3-D/General';

/**
 * POODLE 3-D RENDERER
 * Advanced 3-D spherical projection rendering for Anninne-Amelia Rose Julisus.
 */

let lastLogTime = 0;
const LOG_INTERVAL = 5000;

interface Point3D {
  x: number;
  y: number;
  z: number;
}

interface Sphere3D {
  center: Point3D;
  radius: number;
  gradient: {
    stop0: string;
    stop1: string;
  };
}

const rotateY = (p: Point3D, angle: number): Point3D => {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: p.x * cos - p.z * sin,
    y: p.y,
    z: p.x * sin + p.z * cos,
  };
};

const renderSphere3D = (
  ctx: CanvasRenderingContext2D,
  sphere: Sphere3D,
  rotation: number,
  viewWidth: number,
  viewHeight: number,
  fov: number = ANNINNE_AMELIA_3D_CALIBRATION.fov
) => {
  const rotatedCenter = rotateY(sphere.center, rotation);
  const scale = fov / (fov + rotatedCenter.z);
  const projX = viewWidth / 2 + rotatedCenter.x * scale;
  const projY = viewHeight / 2 + rotatedCenter.y * scale;
  const projRadius = sphere.radius * scale;

  if (projRadius <= 0) return;

  ctx.save();
  const grad = ctx.createRadialGradient(
    projX - projRadius * 0.3,
    projY - projRadius * 0.3,
    projRadius * 0.1,
    projX,
    projY,
    projRadius
  );
  grad.addColorStop(0, sphere.gradient.stop0);
  grad.addColorStop(1, sphere.gradient.stop1);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(projX, projY, projRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

export function drawAnninneAmelia3D(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number = 0,
  angleY: number = 0
) {
  const { coatPalette } = ANNINNE_AMELIA_3D_CALIBRATION;
  const breathing = Math.sin(time * 2.5) * 3;
  // Standardized 400ms (2.5 Hz -> ~15.708 rad/s) gallop bounce
  const gallopTime = (time * 1000) % 400;
  const gallopBounce = Math.sin((gallopTime / 400) * Math.PI) * 4.5;

  // Tail angled at 45 degrees with enlarged ball tip
  const tailRad = (ANNINNE_AMELIA_3D_CALIBRATION.tailAngleDegrees * Math.PI) / 180;
  const tailYOffset = -Math.sin(tailRad) * 65 + Math.sin(time * 4.5) * 8;
  const tailZOffset = 180 + Math.cos(tailRad) * 55;

  const components: Sphere3D[] = [
    // Chest (massive 6' shoulder frame)
    {
      center: { x: 0, y: 95 + gallopBounce, z: 80 },
      radius: 118 + breathing,
      gradient: { stop0: coatPalette.highlight, stop1: coatPalette.mid },
    },
    // Rear torso sphere
    {
      center: { x: 0, y: 78 + gallopBounce, z: -85 },
      radius: 126 + breathing * 1.15,
      gradient: { stop0: coatPalette.highlight, stop1: coatPalette.shadow },
    },
    // Perched head (head stability: locked to poodleYOffset only, long wavy red-orange crown, no external ears)
    {
      center: { x: 0, y: -135 + gallopBounce, z: -145 },
      radius: 96,
      gradient: { stop0: coatPalette.highlight, stop1: coatPalette.mid },
    },
    // Glossy tan inner face / snout contour
    {
      center: { x: 0, y: -125 + gallopBounce, z: -225 },
      radius: 56,
      gradient: { stop0: '#e8b892', stop1: coatPalette.skinTan },
    },
    // Golden tiara vertical diamond gem projection
    {
      center: { x: 0, y: -235 + gallopBounce, z: -150 },
      radius: 20,
      gradient: { stop0: '#fff8c9', stop1: coatPalette.tiaraGold },
    },
    // Enlarged 45-degree angled tail ball tip
    {
      center: { x: 0, y: 40 + gallopBounce + tailYOffset, z: tailZOffset },
      radius: 44,
      gradient: { stop0: coatPalette.highlight, stop1: coatPalette.mid },
    },
  ];

  const sortedComponents = components
    .map((c) => ({ ...c, rotatedZ: rotateY(c.center, angleY).z }))
    .sort((a, b) => b.rotatedZ - a.rotatedZ);

  const now = Date.now();
  if (now - lastLogTime > LOG_INTERVAL) {
    DiagnosticManager.logGraphics(
      'AnninneAmelia3DRenderer',
      `Rendering Anninne-Amelia 3-D. Angle: ${angleY.toFixed(1)}`
    );
    lastLogTime = now;
  }

  sortedComponents.forEach((sphere) => {
    renderSphere3D(ctx, sphere, angleY, width, height);
  });
}
