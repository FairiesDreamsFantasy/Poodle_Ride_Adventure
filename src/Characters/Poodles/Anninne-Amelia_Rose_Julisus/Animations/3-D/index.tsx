/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DiagnosticManager } from '@/src/System/Diagnostics/DiagnosticManager';

interface Point3D {
  x: number;
  y: number;
  z: number;
}

interface Sphere3D {
  center: Point3D;
  radius: number;
  color: string;
  gradient?: {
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
    z: p.x * sin + p.z * cos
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
  const gradX = projX - projRadius * 0.3;
  const gradY = projY - projRadius * 0.3;
  const grad = ctx.createRadialGradient(gradX, gradY, projRadius * 0.1, projX, projY, projRadius);

  if (sphere.gradient) {
    grad.addColorStop(0, sphere.gradient.stop0);
    grad.addColorStop(1, sphere.gradient.stop1);
  } else {
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(1, sphere.color);
  }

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
  time: number,
  angleY: number = 0
) {
  const breathing = Math.sin(time * 2.5) * 3;
  const gallopBounce = Math.sin(time * 15.7) * 4;

  const components: Sphere3D[] = [
    {
      center: { x: 0, y: 100 + gallopBounce, z: 80 },
      radius: 125 + breathing,
      color: "#f5f5f5",
      gradient: { stop0: "#ffffff", stop1: "#e0e0e0" }
    },
    {
      center: { x: 0, y: 70 + gallopBounce, z: -80 },
      radius: 135 + breathing * 1.2,
      color: "#f0f0f0",
      gradient: { stop0: "#ffffff", stop1: "#dcdcdc" }
    },
    {
      center: { x: 0, y: -130 + gallopBounce, z: -150 },
      radius: 105,
      color: "#ff8c00", // Red-orange hair tone
      gradient: { stop0: "#ffa500", stop1: "#e67e22" }
    },
    {
      center: { x: -110, y: -100 + gallopBounce, z: -140 },
      radius: 55,
      color: "#ffffff"
    },
    {
      center: { x: 110, y: -100 + gallopBounce, z: -140 },
      radius: 55,
      color: "#ffffff"
    }
  ];

  const sortedComponents = components
    .map(c => ({ ...c, rotatedZ: rotateY(c.center, angleY).z }))
    .sort((a, b) => b.rotatedZ - a.rotatedZ);

  sortedComponents.forEach(sphere => {
    renderSphere3D(ctx, sphere, angleY, width, height);
  });
}
