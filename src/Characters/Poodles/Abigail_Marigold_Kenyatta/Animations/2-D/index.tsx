/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Abigail Marigold Kenyatta: 2nd-Rendering
 * Featuring refined craftsmanship for the ally character.
 */

import { DiagnosticManager } from '@/src/System/Diagnostics/DiagnosticManager';
import {
  createSeededPRNG,
  getCachedLocalLinearGradient,
  getCachedLocalRadialGradient,
} from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';

let lastLogTime = 0;
const LOG_INTERVAL = 5000;

const abigailRng = createSeededPRNG(0xab19a11);

export const ABIGAIL_FUR_RANDOM = Array.from({ length: 80 }, () => ({
  angle: abigailRng() * Math.PI * 2,
  r: 35 + abigailRng() * 20
}));

// Precomputed deterministic fur radii (200) and hair strands (60) — eliminates 380 Math.random() calls/frame
const ABIGAIL_FUR_STROKES = Array.from({ length: 200 }, (_, i) => {
  const angle = (i / 200) * Math.PI * 2;
  return {
    isFront: i < 120,
    cos: Math.cos(angle),
    sin: Math.sin(angle),
    rFactor: 0.1 + abigailRng() * 0.9,
  };
});

const ABIGAIL_HAIR_STRANDS = Array.from({ length: 60 }, () => ({
  dx: -90 + abigailRng() * 180,
  dy: -40 + abigailRng() * 20,
  len: 120 + abigailRng() * 40,
}));

export const ABIGAIL_DIMENSIONS = {
    shoulderHeightFeet: 5.25, 
    totalHeightFeet: 8.0, 
    tiaraHeightFeet: 9.0, 
    headWidth: 100.8, // Excludes ears (precision update)
    headHeight: 86.4, // Excludes ears (precision update) 
    headScale: 1.15,
    neckWidth: 65,
    description: "Elegant, slender, and athletic build finalized via scientific precision."
};

export function drawAbigailRiderView(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isLeaning: boolean,
  time: number,
  isPetting: boolean = false,
  lastPetTime: number = 0
) {
  const centerX = width / 2;
  const bottomY = height - 50;
  
  ctx.save();

  const tailWagSpeed = isPetting ? 15 : 6;
  const tailWagRange = isPetting ? 0.3 : 0.1;
  const gallopTime = (time * 1000) % 300;
  const gallopBounce = Math.sin((gallopTime / 300) * Math.PI) * 4;
  const leanOffset = isLeaning ? 45 : 0;
  
  const poodleYOffset = gallopBounce;
  const riderYOffset = leanOffset + gallopBounce;
  
  const now = Date.now();
  if (now - lastLogTime > LOG_INTERVAL) {
    DiagnosticManager.logGraphics('AbigailRenderer', `Rendering Abigail. Gallop (300ms) Bounce: ${poodleYOffset.toFixed(1)}`);
    lastLogTime = now;
  }

  const breathing = Math.sin(time * 3.5) * 4;
  
  const bodyY = bottomY - 150 + poodleYOffset;
  const bodyRadius = 110 + breathing * 0.4;
  const bodyGradFront = getCachedLocalRadialGradient(
    ctx,
    'abigail|bodyFront',
    -35, -20, 15,
    0, 0, 110,
    [[0, "#fffaf0"], [1, "#fdf5e6"]]
  );
  ctx.save();
  ctx.translate(centerX, bodyY);
  ctx.fillStyle = bodyGradFront;
  ctx.beginPath();
  ctx.ellipse(0, 0, bodyRadius, 100 + breathing * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const backY = bodyY + 30; 
  const backRadius = 100 + breathing * 0.3;
  const bodyGradBack = getCachedLocalRadialGradient(
    ctx,
    'abigail|bodyBack',
    -30, -15, 10,
    0, 0, 100,
    [[0, "#fffaf0"], [1, "#f5f5dc"]]
  );
  ctx.save();
  ctx.translate(centerX, backY);
  ctx.fillStyle = bodyGradBack;
  ctx.beginPath();
  ctx.ellipse(0, 0, backRadius, 90 + breathing * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < ABIGAIL_FUR_STROKES.length; i++) {
    const s = ABIGAIL_FUR_STROKES[i];
    const currentY = s.isFront ? bodyY : backY;
    const currentRadius = s.isFront ? bodyRadius : backRadius;
    const r = currentRadius * s.rFactor;
    const fx = centerX + s.cos * r;
    const fy = currentY + s.sin * r * 0.9;
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + s.cos * 5, fy + s.sin * 5);
  }
  ctx.stroke();

  const riderY = bottomY - 210 + riderYOffset;
  const riderWidth = 70; 
  const riderHeight = 90;
  const riderGrad = getCachedLocalLinearGradient(
    ctx,
    'abigail|rider',
    -riderWidth / 2, 0,
    riderWidth / 2, 0,
    [[0, "#00008b"], [0.5, "#0000ff"], [1, "#00008b"]]
  );
  ctx.save();
  ctx.translate(centerX, riderY);
  ctx.fillStyle = riderGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, riderWidth / 2, riderHeight / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#3b2219";
  ctx.beginPath();
  ctx.arc(centerX, riderY - 60, 20, 0, Math.PI * 2);
  ctx.fill();

  const legFusionDepth = 25; 
  ctx.save();
  ctx.translate(centerX, bottomY - 80 + riderYOffset + legFusionDepth);
  
  const legGrad = getCachedLocalLinearGradient(
    ctx,
    'abigail|leg',
    -80, -60,
    -20, 60,
    [[0, "#00008b"], [1, "#000044"]]
  );
  ctx.fillStyle = legGrad;
  
  ctx.beginPath();
  ctx.ellipse(-42, 0, 25, 55, Math.PI / 8, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.beginPath();
  ctx.ellipse(42, 0, 25, 55, -Math.PI / 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const headRadiusX = ABIGAIL_DIMENSIONS.headWidth / 2;
  const headRadiusY = ABIGAIL_DIMENSIONS.headHeight / 2;
  const headY = bottomY - 187.2 + poodleYOffset; 
  const hScale = ABIGAIL_DIMENSIONS.headScale;

  ctx.strokeStyle = "rgba(253, 245, 230, 0.8)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < ABIGAIL_HAIR_STRANDS.length; i++) {
    const h = ABIGAIL_HAIR_STRANDS[i];
    const hairX = centerX + h.dx;
    const hairY = headY + h.dy;
    ctx.moveTo(hairX, hairY);
    ctx.bezierCurveTo(hairX + 20, hairY + h.len / 2, hairX - 20, hairY + h.len, hairX, hairY + h.len);
  }
  ctx.stroke();
  
  const headGrad = getCachedLocalRadialGradient(
    ctx,
    'abigail|head',
    -15 * hScale, -15 * hScale, 10 * hScale,
    0, 0, headRadiusX,
    [[0, "#fffaf0"], [1, "#faf0e6"]]
  );
  ctx.save();
  ctx.translate(centerX, headY);
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, headRadiusX, headRadiusY, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tiaraY = headY - headRadiusY - 15; 
  ctx.fillStyle = "#b76e79"; 
  ctx.beginPath();
  ctx.moveTo(centerX - 60, tiaraY);
  ctx.quadraticCurveTo(centerX, tiaraY - 40, centerX + 60, tiaraY);
  ctx.lineTo(centerX + 60, tiaraY + 15);
  ctx.quadraticCurveTo(centerX, tiaraY - 25, centerX - 60, tiaraY + 15);
  ctx.closePath();
  ctx.fill();

  for (let i = -2; i <= 2; i++) {
    const fx = centerX + i * 25;
    const fy = tiaraY - 5 - (Math.abs(i) === 0 ? 10 : 0);
    ctx.fillStyle = "#fffaf0"; 
    ctx.beginPath();
    for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        const px = fx + Math.cos(pa) * 6;
        const py = fy + Math.sin(pa) * 6;
        ctx.moveTo(px + 5, py);
        ctx.arc(px, py, 5, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.fillStyle = "#ffdb58"; 
    ctx.beginPath();
    ctx.arc(fx, fy, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  const fx = centerX;
  const fy = tiaraY - 15;
  
  ctx.fillStyle = "#ffb6c1"; 
  ctx.beginPath();
  for (let p = 0; p < 6; p++) {
    const pa = (p / 6) * Math.PI * 2;
    const px = fx + Math.cos(pa) * 15;
    const py = fy + Math.sin(pa) * 15;
    ctx.moveTo(px + 12, py);
    ctx.ellipse(px, py, 12, 8, pa, 0, Math.PI * 2);
  }
  ctx.fill();
  
  const gemGrad = getCachedLocalRadialGradient(
    ctx,
    'abigail|gem',
    -5, -5, 2,
    0, 0, 15,
    [[0, "#ffffff"], [0.3, "#ff69b4"], [1, "#c71585"]]
  );
  ctx.save();
  ctx.translate(fx, fy);
  ctx.fillStyle = gemGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.beginPath();
  ctx.arc(fx - 4, fy - 4, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255, 165, 0, 0.15)"; 
  ctx.beginPath();
  ctx.ellipse(centerX + 20, headY - 30, 40, 20, Math.PI/4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#4169e1"; 
  ctx.beginPath();
  ctx.arc(centerX - 25 * hScale, headY - 5, 7 * hScale, 0, Math.PI * 2);
  ctx.arc(centerX + 25 * hScale, headY - 5, 7 * hScale, 0, Math.PI * 2);
  ctx.fill();

  const noseY = headY + 25;
  const noseWidth = 14 * hScale;
  const noseHeight = 9 * hScale;
  const noseGrad = getCachedLocalRadialGradient(
    ctx,
    'abigail|nose',
    -3 * hScale, -2 * hScale, 2 * hScale,
    0, 0, noseWidth,
    [[0, "#ffc0cb"], [0.7, "#ffb6c1"], [1, "#ff69b4"]]
  );
  ctx.save();
  ctx.translate(centerX, noseY);
  ctx.fillStyle = noseGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, noseWidth, noseHeight, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.beginPath();
  ctx.ellipse(centerX - 5 * hScale, noseY - 3 * hScale, 6 * hScale, 3 * hScale, -Math.PI / 6, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(centerX - 7 * hScale, noseY - 4 * hScale, 1.5 * hScale, 0, Math.PI * 2);
  ctx.fill();

  const collarY = bottomY - 135 + poodleYOffset;
  ctx.fillStyle = "#b76e79"; 
  ctx.beginPath();
  // @ts-ignore
  if (ctx.roundRect) {
    // @ts-ignore
    ctx.roundRect(centerX - 65, collarY, 130, 25, 5);
  } else {
    ctx.rect(centerX - 65, collarY, 130, 25);
  }
  ctx.fill();
  
  ctx.strokeStyle = "rgba(0, 0, 0, 0.1)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const dx = centerX - 50 + i * 25;
    ctx.moveTo(dx, collarY + 5);
    ctx.lineTo(dx + 10, collarY + 12.5);
    ctx.lineTo(dx, collarY + 20);
    ctx.lineTo(dx - 10, collarY + 12.5);
    ctx.closePath();
  }
  ctx.stroke();

  ctx.fillStyle = "rgba(224, 255, 255, 0.9)";
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const dx = centerX - 50 + i * 25;
    ctx.moveTo(dx, collarY + 8);
    ctx.lineTo(dx + 5, collarY + 12.5);
    ctx.lineTo(dx, collarY + 17);
    ctx.lineTo(dx - 5, collarY + 12.5);
    ctx.closePath();
  }
  ctx.fill();

  ctx.fillStyle = "white";
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const dx = centerX - 50 + i * 25;
    ctx.moveTo(dx - 0.5, collarY + 10);
    ctx.arc(dx - 2, collarY + 10, 1.5, 0, Math.PI * 2);
  }
  ctx.fill();

  if (isPetting) {
    const petDuration = 0.7;
    const elapsedTime = time - (lastPetTime / 1000);
    const progress = Math.min(elapsedTime / petDuration, 1);
    
    const startY = headY + 20; 
    const endY = headY + 120; 
    const currentY = startY + (endY - startY) * progress;
    
    const handX = centerX - 55;
    const handGrad = getCachedLocalRadialGradient(
      ctx,
      'abigail|hand',
      -5, -5, 5,
      0, 0, 25,
      [[0, "#3b2219"], [1, "#2a1811"]]
    );
    ctx.save();
    ctx.translate(handX, currentY);
    ctx.fillStyle = handGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    
    const rightHandY = bottomY - 100 + riderYOffset;
    ctx.fillStyle = "#3b2219";
    ctx.beginPath();
    ctx.arc(centerX + 60, rightHandY, 20, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const handY = bottomY - 100 + riderYOffset;
    ctx.fillStyle = "#3b2219";
    ctx.beginPath();
    ctx.arc(centerX - 60, handY, 20, 0, Math.PI * 2);
    ctx.arc(centerX + 60, handY, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
