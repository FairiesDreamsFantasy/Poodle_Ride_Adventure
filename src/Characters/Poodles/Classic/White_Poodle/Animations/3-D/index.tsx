/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export const THREE_D_RENDERER = "Classic White Poodle 3D";

interface Point3D {
  x: number;
  y: number;
  z: number;
}

interface Sphere3D {
  center: Point3D;
  radius: number;
  color: string;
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

  const components: Sphere3D[] = [
    { center: { x: 0, y: 92 + gallopBounce, z: 72 }, radius: 96 + breathing, color: '#ececf5' },
    { center: { x: 0, y: 74 + gallopBounce, z: -72 }, radius: 102 + breathing * 1.1, color: '#f0f0f8' },
    { center: { x: 0, y: -108 + gallopBounce, z: -132 }, radius: 80, color: '#ffffff' },
    { center: { x: -84, y: -88 + gallopBounce, z: -124 }, radius: 42, color: '#f8f8ff' },
    { center: { x: 84, y: -88 + gallopBounce, z: -124 }, radius: 42, color: '#f8f8ff' },
    { center: { x: 0, y: -195 + gallopBounce, z: -135 }, radius: 14, color: '#ff1493' }, // Heart gem
    { center: { x: 0, y: 42 + gallopBounce + Math.sin(time * 5) * 14, z: 185 }, radius: 32, color: '#ffffff' },
  ];

  const fov = 800;
  components
    .map((c) => ({ ...c, rotatedZ: rotateY(c.center, angleY).z }))
    .sort((a, b) => b.rotatedZ - a.rotatedZ)
    .forEach((sphere) => {
      const rot = rotateY(sphere.center, angleY);
      const scale = fov / (fov + rot.z);
      const projX = width / 2 + rot.x * scale;
      const projY = height / 2 + rot.y * scale;
      const projR = sphere.radius * scale;
      if (projR <= 0) return;

      ctx.save();
      const grad = ctx.createRadialGradient(projX - projR * 0.3, projY - projR * 0.3, projR * 0.1, projX, projY, projR);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(1, sphere.color);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(projX, projY, projR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
}
