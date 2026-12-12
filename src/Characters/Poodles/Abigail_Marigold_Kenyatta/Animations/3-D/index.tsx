/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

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
    grad.addColorStop(0, "#fff8dc");
    grad.addColorStop(1, sphere.color);
  }

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(projX, projY, projRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

export function drawAbigail3D(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  angleY: number = 0
) {
  const breathing = Math.sin(time * 2.5) * 2.5;
  const gallopBounce = Math.sin(time * 20.9) * 3.5; // High-precision 300ms gallop rhythm (Standardization AA)

  const components: Sphere3D[] = [
    {
      center: { x: 0, y: 95 + gallopBounce, z: 75 },
      radius: 100 + breathing,
      color: "#e6c280",
      gradient: { stop0: "#fff8dc", stop1: "#d4a373" }
    },
    {
      center: { x: 0, y: 75 + gallopBounce, z: -75 },
      radius: 110 + breathing * 1.1,
      color: "#e6c280",
      gradient: { stop0: "#fff8dc", stop1: "#ccd5ae" }
    },
    {
      center: { x: 0, y: -110 + gallopBounce, z: -140 },
      radius: 85,
      color: "#b76e79", // Rose-gold tiara accent
      gradient: { stop0: "#ffccd5", stop1: "#b76e79" }
    },
    {
      center: { x: -90, y: -90 + gallopBounce, z: -130 },
      radius: 45,
      color: "#fefae0"
    },
    {
      center: { x: 90, y: -90 + gallopBounce, z: -130 },
      radius: 45,
      color: "#fefae0"
    }
  ];

  const sortedComponents = components
    .map(c => ({ ...c, rotatedZ: rotateY(c.center, angleY).z }))
    .sort((a, b) => b.rotatedZ - a.rotatedZ);

  sortedComponents.forEach(sphere => {
    renderSphere3D(ctx, sphere, angleY, width, height);
  });
}
