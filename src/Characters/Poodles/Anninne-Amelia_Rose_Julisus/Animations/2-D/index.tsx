/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * ANNINNE-AMELIA RENDERER (2-D)
 * Centralized canvas rendering logic for Anninne-Amelia Rose Julisus.
 */

import { drawRiderLegs, drawRiderHands } from '@/src/Characters/Riders/Fairy-Rider/Animations/2-D';
import { DiagnosticManager } from '@/src/System/Diagnostics/DiagnosticManager';
import {
  createSeededPRNG,
  getCachedLocalLinearGradient,
  getCachedLocalRadialGradient,
} from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';

const anninneRng = createSeededPRNG(0xaa400e1);

// Fur texture deterministic random values
export const FUR_RANDOM_VALUES_AA = Array.from({ length: 150 }, () => ({
  angle: anninneRng() * Math.PI * 2,
  r: 45 + anninneRng() * 30,
  r2: 80 + anninneRng() * 30
}));

let lastLogTime = 0;
const LOG_INTERVAL = 5000;

const drawAnninneAmeliaPaw = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
  ctx.save();
  ctx.translate(x, y);
  const pawGrad = getCachedLocalRadialGradient(
    ctx,
    'anninne|paw',
    -5, -5, 5,
    0, 0, 30,
    [[0, "#ff7f50"], [1, "#ff4500"]]
  );
  ctx.fillStyle = pawGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
  ctx.beginPath();
  ctx.ellipse(-8, -8, 12, 6, -Math.PI / 4, 0, Math.PI * 2);
  ctx.fill();
  
  const padGrad = getCachedLocalRadialGradient(
    ctx,
    'anninne|pad',
    0, 0, 2,
    0, 0, 15,
    [[0, "#8b0000"], [1, "#ff4500"]]
  );
  ctx.fillStyle = padGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = "#ff4500";
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const tx = -18 + i * 18;
    ctx.moveTo(tx + 11, -18);
    ctx.arc(tx, -18, 11, 0, Math.PI * 2);
  }
  ctx.fill();

  ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const tx = -20 + i * 18;
    ctx.moveTo(tx + 3, -20);
    ctx.arc(tx, -20, 3, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
};

export function drawAnninneAmeliaRiderView(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isLeaning: boolean,
  isGraspingCollar: boolean,
  time: number,
  isUmbrellaEquipped: boolean = false,
  isUmbrellaOpen: boolean = false,
  isPetting: boolean = false,
  lastPetTime: number = 0
) {
  const centerX = width / 2;
  const bottomY = height - 50;
  
  ctx.save();
  
  if (isUmbrellaEquipped) {
    const umbrellaY = bottomY - 420 + (isLeaning ? 60 : 0);
    const umbrellaX = centerX - 45;
    
    ctx.strokeStyle = "#silver";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(umbrellaX, umbrellaY);
    ctx.lineTo(umbrellaX, umbrellaY - 160);
    ctx.stroke();
    
    if (isUmbrellaOpen) {
       const canopyWidth = 220;
       const canopyHeight = 90;
       const umbrellaGrad = getCachedLocalLinearGradient(
         ctx,
         'anninne|umbrella',
         -canopyWidth / 2, 0,
         canopyWidth / 2, 0,
         [[0, "#white"], [0.5, "#ffc0cb"], [1, "#white"]]
       );
       
       ctx.save();
       ctx.translate(umbrellaX, umbrellaY - 160);
       ctx.fillStyle = umbrellaGrad;
       ctx.beginPath();
       ctx.ellipse(0, 0, canopyWidth / 2, canopyHeight / 2, 0, Math.PI, 0); 
       ctx.fill();
       ctx.restore();
    } else {
       ctx.fillStyle = "#ffc0cb";
       ctx.beginPath();
       ctx.ellipse(umbrellaX, umbrellaY - 180, 18, 70, 0, 0, Math.PI * 2);
       ctx.fill();
    }
  }

  const gallopTime = (time * 1000) % 400;
  const gallopBounce = Math.sin((gallopTime / 400) * Math.PI) * 7;
  const leanOffset = isLeaning ? 60 : 0;
  
  const poodleYOffset = gallopBounce;
  const riderYOffset = leanOffset + gallopBounce;

  const breathing = Math.sin(time * 2.5) * 6;

  const now = Date.now();
  if (now - lastLogTime > LOG_INTERVAL) {
    DiagnosticManager.logGraphics('AnninneAmeliaRenderer (2-D)', `Rendering Anninne-Amelia 2-D. Bounce: ${poodleYOffset.toFixed(1)}`);
    lastLogTime = now;
  }
  
  const frontGrad = getCachedLocalRadialGradient(
    ctx,
    'anninne|front',
    -50, -20, 25,
    0, 0, 180,
    [[0, "#ff7f50"], [1, "#ff4500"]]
  );
  ctx.save();
  ctx.translate(centerX, bottomY - 180 + poodleYOffset);
  ctx.fillStyle = frontGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 140 + breathing * 0.5, 125 + breathing * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
  ctx.beginPath();
  ctx.ellipse(centerX - 60, bottomY - 220 + poodleYOffset, 40, 20, -Math.PI/6, 0, Math.PI * 2);
  ctx.fill();
  
  const backGrad = getCachedLocalRadialGradient(
    ctx,
    'anninne|back',
    -40, -20, 25,
    0, 0, 170,
    [[0, "#ff6347"], [1, "#ff4500"]]
  );
  ctx.save();
  ctx.translate(centerX, bottomY - 140 + poodleYOffset);
  ctx.fillStyle = backGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 130 + breathing * 0.4, 120 + breathing * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "rgba(255, 127, 80, 0.5)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 120; i++) {
    const { angle, r } = FUR_RANDOM_VALUES_AA[i % 150];
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const baseY = bottomY + (i < 60 ? -180 : -140) + poodleYOffset;
    ctx.moveTo(centerX + cos * r, baseY + sin * r);
    ctx.lineTo(centerX + cos * (r + 18), baseY + sin * (r + 18));
  }
  ctx.stroke();

  const riderY = bottomY - 250 + riderYOffset;
  const riderWidth = 85;
  const riderHeight = 110;
  const riderGrad = getCachedLocalLinearGradient(
    ctx,
    'anninne|rider',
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
  ctx.arc(centerX, riderY - 70, 24, 0, Math.PI * 2);
  ctx.fill();

  drawRiderLegs(ctx, centerX, bottomY, riderYOffset);

  const headW = 100; // Excludes ears (precision update)
  const headH = 95; // Excludes ears (precision update)
  const headY = bottomY - 380 + poodleYOffset;
  
  const headGrad = getCachedLocalRadialGradient(
    ctx,
    'anninne|head',
    -30, -30, 15,
    0, 0, headW * 1.2,
    [[0, "#ff8c00"], [1, "#ff4500"]]
  );
  ctx.save();
  ctx.translate(centerX, headY);
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, headW, headH, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#ff7f50"; 
  for (let i = 0; i < 14; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const verticalSpread = Math.floor(i / 2);
    const wave = Math.sin(time * 2 + verticalSpread) * 8;
    const horizontalOpening = (verticalSpread === 0) ? 20 : 0;
    const x = centerX + (side * (85 + horizontalOpening)) + wave;
    const y = headY + (verticalSpread * 35) + 5;
    ctx.beginPath();
    ctx.ellipse(x, y, 77, 105, (side * Math.PI / 10) + (wave * 0.02), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
    ctx.beginPath();
    ctx.ellipse(x - (side * 20), y - 30, 22, 44, side * Math.PI/10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff7f50";
  }

  ctx.fillStyle = "#0000ff";
  ctx.beginPath();
  ctx.ellipse(centerX - 35, headY - 15, 12, 16, 0, 0, Math.PI * 2);
  ctx.ellipse(centerX + 35, headY - 15, 12, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.beginPath();
  ctx.arc(centerX - 40, headY - 22, 6, 0, Math.PI * 2);
  ctx.arc(centerX + 30, headY - 22, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
  ctx.beginPath();
  ctx.arc(centerX - 32, headY - 8, 3, 0, Math.PI * 2);
  ctx.arc(centerX + 38, headY - 8, 3, 0, Math.PI * 2);
  ctx.fill();

  const noseY = headY + 35;
  const noseGrad = getCachedLocalRadialGradient(
    ctx,
    'anninne|nose',
    -5, -4, 3,
    0, 0, 20,
    [[0, "#ff6347"], [1, "#8b0000"]]
  );
  ctx.save();
  ctx.translate(centerX, noseY);
  ctx.fillStyle = noseGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.ellipse(centerX - 6, noseY - 4, 8, 4, -Math.PI / 8, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.arc(centerX - 9, noseY - 6, 2, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.beginPath();
  ctx.ellipse(centerX + 6, noseY + 4, 4, 2, Math.PI / 6, 0, Math.PI * 2);
  ctx.fill();

  const tiaraY = headY - 110;
  const tiaraGrad = getCachedLocalLinearGradient(
    ctx,
    'anninne|tiara',
    -60, -60,
    60, 0,
    [[0, "#ffd700"], [0.5, "#fffacd"], [1, "#ffd700"]]
  );
  ctx.save();
  ctx.translate(centerX, tiaraY);
  ctx.fillStyle = tiaraGrad;
  ctx.beginPath();
  ctx.moveTo(-65, 0);
  ctx.lineTo(0, -70);
  ctx.lineTo(65, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.beginPath();
  ctx.moveTo(-12, -55);
  ctx.lineTo(0, -75);
  ctx.lineTo(12, -55);
  ctx.fill();
  
  const gemPulse = Math.sin(time * 5) * 1;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(0, -55 - gemPulse);
  ctx.lineTo(15, -33);
  ctx.lineTo(0, -11 + gemPulse);
  ctx.lineTo(-15, -33);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const tailWagSpeed = isPetting ? 12 : 4;
  const tailWagRange = isPetting ? 0.3 : 0.1;
  const tailAngle = -Math.PI / 4 + Math.sin(time * tailWagSpeed) * tailWagRange; 
  const tailX = centerX + 120;
  const tailY = bottomY - 140 + poodleYOffset;
  
  ctx.strokeStyle = "#ff7f50";
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(tailX, tailY);
  ctx.lineTo(tailX + Math.cos(tailAngle) * 120, tailY + Math.sin(tailAngle) * 120);
  ctx.stroke();
  
  const ballX = tailX + Math.cos(tailAngle) * 120;
  const ballY = tailY + Math.sin(tailAngle) * 120;
  const ballGrad = getCachedLocalRadialGradient(
    ctx,
    'anninne|tailBall',
    -10, -10, 10,
    0, 0, 45,
    [[0, "#ff8c00"], [1, "#ff4500"]]
  );
  ctx.save();
  ctx.translate(ballX, ballY);
  ctx.fillStyle = ballGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (isGraspingCollar) {
    drawRiderHands(ctx, centerX, bottomY, riderYOffset);
    const collarY = bottomY - 165 + poodleYOffset;
    ctx.fillStyle = "#ffd700";
    ctx.fillRect(centerX - 80, collarY, 160, 30);
    for (let i = 0; i < 5; i++) {
        const x = centerX - 65 + i * 32;
        ctx.fillStyle = i % 2 === 0 ? "#00ff00" : "#ff0000";
        ctx.beginPath();
        ctx.moveTo(x, collarY + 15);
        ctx.lineTo(x + 10, collarY + 5);
        ctx.lineTo(x + 20, collarY + 15);
        ctx.lineTo(x + 10, collarY + 25);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.stroke();
    }
    ctx.fillStyle = "#e0ffff";
    ctx.beginPath();
    ctx.moveTo(centerX - 25, collarY + 50);
    ctx.lineTo(centerX, collarY + 35);
    ctx.lineTo(centerX + 25, collarY + 50);
    ctx.lineTo(centerX, collarY + 65);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.beginPath();
    ctx.arc(centerX - 5, collarY + 45, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (isPetting) {
    const petDuration = 0.7;
    const elapsedTime = time - (lastPetTime / 1000);
    const progress = Math.min(elapsedTime / petDuration, 1);
    const startY = tiaraY;
    const endY = headY + 50; 
    const currentY = startY + (endY - startY) * progress;
    const handX = centerX - 40;
    const handGrad = getCachedLocalRadialGradient(
      ctx,
      'anninne|handPet',
      -5, -5, 5,
      0, 0, 25,
      [[0, "#3b2219"], [1, "#2a1811"]]
    );
    ctx.save();
    ctx.translate(handX, currentY);
    ctx.fillStyle = handGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const rightHandY = bottomY - 120 + riderYOffset;
    ctx.fillStyle = "#3b2219";
    ctx.beginPath();
    ctx.arc(centerX + 60, rightHandY, 20, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const handY = bottomY - 120 + riderYOffset;
    ctx.fillStyle = "#3b2219";
    ctx.beginPath();
    ctx.arc(centerX - 60, handY, 20, 0, Math.PI * 2);
    ctx.arc(centerX + 60, handY, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  drawAnninneAmeliaPaw(ctx, centerX - 120, bottomY - 25 + poodleYOffset);
  drawAnninneAmeliaPaw(ctx, centerX + 120, bottomY - 25 + poodleYOffset);

  ctx.restore();
}
