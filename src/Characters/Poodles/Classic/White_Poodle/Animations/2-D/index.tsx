/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export const TWO_D_RENDERER = "Classic White Poodle 2D";

/**
 * Classic White Poodle: Vintage 2D-Shaded Rider View
 * Preserves pink tiara with heart-shaped gem, pink collar with white horizontal diamonds,
 * cold & wet pink button nose without nostrils, and acute tail angle.
 */
export function drawClassicWhitePoodleRiderView(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isLeaning: boolean,
  isGraspingCollar: boolean,
  time: number,
  isPetting: boolean = false
) {
  const centerX = width / 2;
  const bottomY = height - 45;
  const gallopBounce = Math.sin(time * 12) * 3.5;
  const leanOffset = isLeaning ? 38 : 0;
  const poodleYOffset = gallopBounce;
  const riderYOffset = leanOffset + gallopBounce;
  const breathing = Math.sin(time * 2.5) * 3;

  ctx.save();

  // Acute wagging tail with white ball tip
  const tailWag = Math.sin(time * (isPetting ? 12 : 5)) * 0.14;
  ctx.save();
  ctx.translate(centerX + 58, bottomY - 125 + poodleYOffset);
  ctx.rotate(0.45 + tailWag);
  ctx.strokeStyle = '#f8f8ff';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(26, -34);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(28, -36, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Front and rear fluffy white spheres
  const rearGrad = ctx.createRadialGradient(centerX - 20, bottomY - 110 + poodleYOffset, 10, centerX, bottomY - 95 + poodleYOffset, 95);
  rearGrad.addColorStop(0, '#ffffff');
  rearGrad.addColorStop(1, '#ececf5');
  ctx.fillStyle = rearGrad;
  ctx.beginPath();
  ctx.ellipse(centerX, bottomY - 95 + poodleYOffset, 92 + breathing * 0.3, 82 + breathing * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();

  const bodyY = bottomY - 138 + poodleYOffset;
  const bodyGrad = ctx.createRadialGradient(centerX - 28, bodyY - 18, 12, centerX, bodyY, 96);
  bodyGrad.addColorStop(0, '#ffffff');
  bodyGrad.addColorStop(1, '#f0f0f8');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(centerX, bodyY, 96 + breathing * 0.35, 86 + breathing * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rider torso + collar grasp hands
  const riderY = bottomY - 195 + riderYOffset;
  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath();
  ctx.ellipse(centerX, riderY, 32, 42, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pink collar with white horizontal diamonds
  const collarY = bottomY - 122 + poodleYOffset;
  ctx.fillStyle = '#ff69b4';
  ctx.fillRect(centerX - 56, collarY, 112, 20);
  ctx.fillStyle = '#ffffff';
  for (let i = -2; i <= 2; i++) {
    const dx = centerX + i * 21;
    ctx.beginPath();
    ctx.moveTo(dx, collarY + 5);
    ctx.lineTo(dx + 8, collarY + 10);
    ctx.lineTo(dx, collarY + 15);
    ctx.lineTo(dx - 8, collarY + 10);
    ctx.closePath();
    ctx.fill();
  }

  // Head
  const headY = bottomY - 188 + poodleYOffset;
  const headGrad = ctx.createRadialGradient(centerX - 16, headY - 14, 10, centerX, headY, 64);
  headGrad.addColorStop(0, '#ffffff');
  headGrad.addColorStop(1, '#f2f2fa');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(centerX, headY, 62, 54, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fluffy classic ears
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(centerX - 58, headY + 12, 22, 38, 0.25, 0, Math.PI * 2);
  ctx.ellipse(centerX + 58, headY + 12, 22, 38, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Pink tiara with heart-shaped gem
  const tiaraY = headY - 56;
  ctx.fillStyle = '#ff69b4';
  ctx.beginPath();
  ctx.moveTo(centerX - 42, tiaraY + 10);
  ctx.lineTo(centerX - 24, tiaraY - 10);
  ctx.lineTo(centerX, tiaraY - 22);
  ctx.lineTo(centerX + 24, tiaraY - 10);
  ctx.lineTo(centerX + 42, tiaraY + 10);
  ctx.closePath();
  ctx.fill();

  // Heart gem
  ctx.fillStyle = '#ff1493';
  ctx.beginPath();
  ctx.arc(centerX - 5, tiaraY - 10, 6, 0, Math.PI * 2);
  ctx.arc(centerX + 5, tiaraY - 10, 6, 0, Math.PI * 2);
  ctx.moveTo(centerX - 11, tiaraY - 8);
  ctx.lineTo(centerX, tiaraY + 4);
  ctx.lineTo(centerX + 11, tiaraY - 8);
  ctx.fill();

  // Cold and wet rounded pink nose without nostrils
  const noseY = headY + 14;
  ctx.fillStyle = '#ffb6c1';
  ctx.beginPath();
  ctx.ellipse(centerX, noseY, 12, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(centerX - 4, noseY - 2, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Rider hands (grasping collar or relaxed)
  const handY = isGraspingCollar ? collarY + 10 : bottomY - 98 + riderYOffset;
  ctx.fillStyle = '#6f4e37';
  ctx.beginPath();
  ctx.arc(centerX - 48, handY, 14, 0, Math.PI * 2);
  ctx.arc(centerX + 48, handY, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
