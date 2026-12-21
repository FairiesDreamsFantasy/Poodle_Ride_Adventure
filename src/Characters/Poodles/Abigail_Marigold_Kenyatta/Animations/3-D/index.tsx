/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { DiagnosticManager } from '@/src/System/Diagnostics/DiagnosticManager';

/**
 * POODLE 3-D RENDERER
 * Advanced 3-D spherical projection rendering for Abigail Marigold Kenyatta.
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
  fov: number = 800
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

export const ABIGAIL_3D_CALIBRATION = {
  shoulderHeightFeet: 5.25, // 5 feet 3 inches
  lengthFeet: 7.0,
  tailLengthFeet: 3.0,
  gallopCycleMs: 300,
  headStabilityLocked: true,
} as const;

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

  const components: Sphere3D[] = [
    // Slender athletic front torso
    {
      center: { x: 0, y: 98 + gallopBounce, z: 75 },
      radius: 106 + breathing,
      gradient: { stop0: '#fffaf0', stop1: '#f5deb3' },
    },
    // Rear torso
    {
      center: { x: 0, y: 82 + gallopBounce, z: -78 },
      radius: 112 + breathing * 1.1,
      gradient: { stop0: '#fffaf0', stop1: '#edd7ad' },
    },
    // Slender athletic head form
    {
      center: { x: 0, y: -115 + gallopBounce, z: -145 },
      radius: 88,
      gradient: { stop0: '#fffaf0', stop1: '#faf0e6' },
    },
    // Long flowing waves
    {
      center: { x: -86, y: -95 + gallopBounce, z: -135 },
      radius: 44,
      gradient: { stop0: '#fffaf0', stop1: '#fdf5e6' },
    },
    {
      center: { x: 86, y: -95 + gallopBounce, z: -135 },
      radius: 44,
      gradient: { stop0: '#fffaf0', stop1: '#fdf5e6' },
    },
    // Rose-gold floral tiara center pink gem
    {
      center: { x: 0, y: -206 + gallopBounce, z: -148 },
      radius: 16,
      gradient: { stop0: '#ffffff', stop1: '#ff69b4' },
    },
    // Tail pom
    {
      center: { x: 0, y: 52 + gallopBounce + Math.sin(time * 6) * 14, z: 208 },
      radius: 34,
      gradient: { stop0: '#fffaf0', stop1: '#f5deb3' },
    },
  ];

  const sortedComponents = components
    .map((c) => ({ ...c, rotatedZ: rotateY(c.center, angleY).z }))
    .sort((a, b) => b.rotatedZ - a.rotatedZ);

  const now = Date.now();
  if (now - lastLogTime > LOG_INTERVAL) {
    DiagnosticManager.logGraphics(
      'Abigail3DRenderer',
      `Rendering Abigail 3-D. Angle: ${angleY.toFixed(1)}`
    );
    lastLogTime = now;
  }

  sortedComponents.forEach((sphere) => {
    renderSphere3D(ctx, sphere, angleY, width, height);
  });
}
