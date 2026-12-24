/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * POODLE RENDERER (2-D)
 * Centralized canvas rendering logic for Abigay Rose Kone.
 */

import { drawRiderLegs, drawRiderHands } from '@/src/Characters/Riders/Fairy-Rider/Animations/2-D';
import { DiagnosticManager } from '@/src/System/Diagnostics/DiagnosticManager';
import {
  createSeededPRNG,
  getCachedLocalLinearGradient,
  getCachedLocalRadialGradient,
} from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';

let lastLogTime = 0;
const LOG_INTERVAL = 5000;

const abigayRng = createSeededPRNG(0xab19a7e);

// Pre-calculate deterministic random values for fur texture to save memory
export const FUR_RANDOM_VALUES = Array.from({ length: 100 }, () => {
  const angle = abigayRng() * Math.PI * 2;
  return {
    angle,
    r: 40 + abigayRng() * 25,
    r2: 70 + abigayRng() * 25
  };
});
export const ABIGAY_FUR_RANDOM = FUR_RANDOM_VALUES;

// Paws at the bottom corners (Shaded)
const drawPaw = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
  ctx.save();
  ctx.translate(x, y);
  const pawGrad = getCachedLocalRadialGradient(
    ctx,
    'abigay|paw',
    -5, -5, 5,
    0, 0, 25,
    [[0, "#ffffff"], [1, "#dcdcdc"]]
  );
  ctx.fillStyle = pawGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 25, 0, Math.PI * 2);
  ctx.fill();
  // Pink pads (Shaded)
  const padGrad = getCachedLocalRadialGradient(
    ctx,
    'abigay|pad',
    0, 0, 2,
    0, 0, 12,
    [[0, "#ffc0cb"], [1, "#ffb6c1"]]
  );
  ctx.fillStyle = padGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  // Toes (Shaded)
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const tx = -15 + i * 15;
    ctx.moveTo(tx + 8, -15);
    ctx.arc(tx, -15, 8, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
};

/**
 * Renders the Poodle from a 3rd-person perspective (Rider View)
 */
export function drawPoodleRiderView(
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
  
  // Umbrella Drawing
  if (isUmbrellaEquipped) {
    const umbrellaY = bottomY - 380 + (isLeaning ? 50 : 0);
    const umbrellaX = centerX - 40;
    
    // Shaft
    ctx.strokeStyle = "#silver";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(umbrellaX, umbrellaY);
    ctx.lineTo(umbrellaX, umbrellaY - 150);
    ctx.stroke();
    
    if (isUmbrellaOpen) {
       // Canopy
       const canopyWidth = 200;
       const canopyHeight = 80;
       const umbrellaGrad = getCachedLocalLinearGradient(
         ctx,
         'abigay|umbrella',
         -canopyWidth / 2, 0,
         canopyWidth / 2, 0,
         [[0, "#white"], [0.5, "#ffc0cb"], [1, "#white"]]
       );
       
       ctx.save();
       ctx.translate(umbrellaX, umbrellaY - 150);
       ctx.fillStyle = umbrellaGrad;
       ctx.beginPath();
       ctx.ellipse(0, 0, canopyWidth / 2, canopyHeight / 2, 0, Math.PI, 0); 
       ctx.fill();
       
       // Ribs
       ctx.strokeStyle = "rgba(0,0,0,0.1)";
       ctx.lineWidth = 1;
       ctx.beginPath();
       for (let i = -2; i <= 2; i++) {
         ctx.moveTo(0, 0);
         ctx.lineTo(i * 40, canopyHeight / 4);
       }
       ctx.stroke();
       ctx.restore();
    } else {
       // Closed Umbrella
       ctx.fillStyle = "#ffc0cb";
       ctx.beginPath();
       ctx.ellipse(umbrellaX, umbrellaY - 170, 15, 60, 0, 0, Math.PI * 2);
       ctx.fill();
    }
  }

  // Iconic 1-2-3 Gallop Rhythm Bounce
  const gallopTime = (time * 1000) % 400;
  const gallopBounce = Math.sin((gallopTime / 400) * Math.PI) * 5;
  const leanOffset = isLeaning ? 50 : 0;
  
  const poodleYOffset = gallopBounce;
  const riderYOffset = leanOffset + gallopBounce;
  
  const now = Date.now();
  if (now - lastLogTime > LOG_INTERVAL) {
    DiagnosticManager.logGraphics('PoodleRenderer (2-D)', `Rendering Abigay 2-D View. Bounce: ${poodleYOffset.toFixed(1)}, Lean: ${isLeaning}`);
    lastLogTime = now;
  }

  const breathing = Math.sin(time * 3) * 5;
  
  // Front Sphere
  const frontGrad = getCachedLocalRadialGradient(
    ctx,
    'abigay|front',
    -40, -20, 20,
    0, 0, 150,
    [[0, "#ffffff"], [1, "#e0e0e0"]]
  );
  ctx.save();
  ctx.translate(centerX, bottomY - 160 + poodleYOffset);
  ctx.fillStyle = frontGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 120 + breathing * 0.5, 110 + breathing * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  
  // Back Sphere
  const backGrad = getCachedLocalRadialGradient(
    ctx,
    'abigay|back',
    -30, -20, 20,
    0, 0, 140,
    [[0, "#ffffff"], [1, "#d0d0d0"]]
  );
  ctx.save();
  ctx.translate(centerX, bottomY - 120 + poodleYOffset);
  ctx.fillStyle = backGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 110 + breathing * 0.4, 100 + breathing * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Fur Shimmer (single batched path)
  ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 80; i++) {
    const { angle, r } = FUR_RANDOM_VALUES[i % 100];
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const baseY = bottomY + (i < 40 ? -160 : -120) + poodleYOffset;
    ctx.moveTo(centerX + cos * r, baseY + sin * r);
    ctx.lineTo(centerX + cos * (r + 15), baseY + sin * (r + 15));
  }
  ctx.stroke();

  // Draw Rider
  const riderY = bottomY - 220 + riderYOffset;
  const riderWidth = 80;
  const riderHeight = 100;
  const riderGrad = getCachedLocalLinearGradient(
    ctx,
    'abigay|rider',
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
  ctx.arc(centerX, riderY - 65, 22, 0, Math.PI * 2);
  ctx.fill();

  drawRiderLegs(ctx, centerX, bottomY, riderYOffset);

  // Poodle Head (locked to poodleYOffset for standardized head stability)
  const headScale = 1.25;
  const headY = bottomY - 340 + poodleYOffset;
  const headRadius = 75 * headScale; // Excludes ears (precision update)
  const headGrad = getCachedLocalRadialGradient(
    ctx,
    'abigay|head',
    -20 * headScale, -20 * headScale, 10 * headScale,
    0, 0, headRadius,
    [[0, "#ffffff"], [1, "#f0f0f0"]]
  );
  ctx.save();
  ctx.translate(centerX, headY);
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(0, 0, headRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Ears/Hair
  const earSway = Math.sin(time * 2) * 0.05;
  const earWidth = 45 * headScale;
  const earHeight = 100 * headScale;
  
  ctx.fillStyle = "#f5f5f5";
  ctx.beginPath();
  ctx.ellipse(centerX - 80 * headScale, headY + 20, earWidth, earHeight, Math.PI / 12 + earSway, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(centerX + 80 * headScale, headY + 20, earWidth, earHeight, -Math.PI / 12 - earSway, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = "#0000ff";
  ctx.beginPath();
  ctx.ellipse(centerX - 25 * headScale, headY - 10, 8 * headScale, 10 * headScale, 0, 0, Math.PI * 2);
  ctx.ellipse(centerX + 25 * headScale, headY - 10, 8 * headScale, 10 * headScale, 0, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(centerX - 28 * headScale, headY - 13, 3 * headScale, 0, Math.PI * 2);
  ctx.arc(centerX + 22 * headScale, headY - 13, 3 * headScale, 0, Math.PI * 2);
  ctx.fill();

  // Pink button nose (warm and dry with mirror shine)
  const noseY = headY + 25;
  const noseWidth = 14 * headScale;
  const noseHeight = 9 * headScale;
  const noseGrad = getCachedLocalRadialGradient(
    ctx,
    'abigay|nose',
    -3 * headScale, -2 * headScale, 2 * headScale,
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

  // Nose Highlights
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.beginPath();
  ctx.ellipse(centerX - 5 * headScale, noseY - 3 * headScale, 6 * headScale, 3 * headScale, -Math.PI / 6, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(centerX - 7 * headScale, noseY - 4 * headScale, 1.5 * headScale, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.beginPath();
  ctx.ellipse(centerX + 4 * headScale, noseY + 2 * headScale, 3 * headScale, 1.5 * headScale, Math.PI / 4, 0, Math.PI * 2);
  ctx.fill();

  // Tiara
  const tiaraWidth = 55 * headScale;
  const tiaraY = headY - 90;
  const tiaraGrad = getCachedLocalLinearGradient(
    ctx,
    'abigay|tiara',
    -tiaraWidth, -50,
    tiaraWidth, 0,
    [[0, "#ff1493"], [0.5, "#ff69b4"], [1, "#ff1493"]]
  );
  ctx.save();
  ctx.translate(centerX, tiaraY);
  ctx.fillStyle = tiaraGrad;
  ctx.beginPath();
  ctx.moveTo(-tiaraWidth, 0);
  ctx.lineTo(0, -50);
  ctx.lineTo(tiaraWidth, 0);
  ctx.closePath();
  ctx.fill();
  
  const gemPulse = Math.sin(time * 4) * 0.5;
  const gemRadius = 4;
  const gemGrad = getCachedLocalRadialGradient(
    ctx,
    'abigay|gem',
    -1, -32, 0.5,
    0, -30, gemRadius,
    [[0, "#ffffff"], [0.3, "#ff1493"], [1, "#8b0000"]]
  );
  ctx.fillStyle = gemGrad;
  ctx.beginPath();
  ctx.arc(0, -30, gemRadius + gemPulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Tail
  const tailWagSpeed = isPetting ? 12 : 5;
  const tailWagRange = isPetting ? 0.4 : 0.2;
  const tailAngle = -Math.PI / 4 + Math.sin(time * tailWagSpeed) * tailWagRange; 
  const tailX = centerX + 100;
  const tailY = bottomY - 120 + poodleYOffset;
  
  const stemGrad = getCachedLocalLinearGradient(
    ctx,
    'abigay|tailStem',
    -5, 0,
    5, 0,
    [[0, "#d0d0d0"], [0.5, "#ffffff"], [1, "#d0d0d0"]]
  );
  ctx.save();
  ctx.translate(tailX, tailY);
  ctx.strokeStyle = stemGrad;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(tailAngle) * 90, Math.sin(tailAngle) * 90);
  ctx.stroke();
  
  const ballSize = 38;
  const ballGrad = getCachedLocalRadialGradient(
    ctx,
    'abigay|tailBall',
    -8, -8, 8,
    0, 0, ballSize,
    [[0, "#ffffff"], [1, "#e0e0e0"]]
  );
  ctx.translate(Math.cos(tailAngle) * 90, Math.sin(tailAngle) * 90);
  ctx.fillStyle = ballGrad;
  ctx.beginPath();
  ctx.arc(0, 0, ballSize, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Hands & Collar
  if (isGraspingCollar) {
    drawRiderHands(ctx, centerX, bottomY, riderYOffset);
    
    const collarY = bottomY - 145 + poodleYOffset;
    const collarGrad = getCachedLocalLinearGradient(
      ctx,
      'abigay|collar',
      -70, 0,
      -70, 25,
      [[0, "#c71585"], [0.5, "#ff69b4"], [1, "#c71585"]]
    );
    ctx.save();
    ctx.translate(centerX, collarY);
    ctx.fillStyle = collarGrad;
    ctx.fillRect(-70, 0, 140, 25);
    
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
        const cx = -50 + i * 28;
        ctx.moveTo(cx - 5, 12);
        ctx.lineTo(cx, 6);
        ctx.lineTo(cx + 5, 12);
        ctx.lineTo(cx, 18);
        ctx.closePath();
    }
    ctx.fill();
    
    const charmGrad = getCachedLocalRadialGradient(
      ctx,
      'abigay|charm',
      -5, 35, 2,
      0, 40, 16,
      [[0, "#ffffff"], [0.5, "#e0ffff"], [1, "#afeeee"]]
    );
    ctx.fillStyle = charmGrad;
    ctx.beginPath();
    ctx.moveTo(0, 25);
    ctx.lineTo(-15, 40);
    ctx.lineTo(0, 55);
    ctx.lineTo(15, 40);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (isPetting) {
    const petDuration = 0.7;
    const elapsedTime = time - (lastPetTime / 1000);
    const progress = Math.min(elapsedTime / petDuration, 1);
    
    const startY = tiaraY;
    const endY = headY + 40;
    const currentY = startY + (endY - startY) * progress;
    
    const handX = centerX - 45;
    const handGrad = getCachedLocalRadialGradient(
      ctx,
      'abigay|handPet',
      -5, -5, 5,
      0, 0, 25,
      [[0, "#3b2219"], [1, "#2a1811"]]
    );
    ctx.save();
    ctx.translate(handX, currentY);
    ctx.fillStyle = handGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    
    const handY = bottomY - 110 + riderYOffset;
    ctx.fillStyle = "#3b2219";
    ctx.beginPath();
    ctx.arc(centerX + 50, handY, 18, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const handY = bottomY - 110 + riderYOffset;
    const handGrad = getCachedLocalRadialGradient(
      ctx,
      'abigay|handIdle',
      -5, 0, 5,
      0, 5, 20,
      [[0, "#3b2219"], [1, "#2a1811"]]
    );
    ctx.save();
    ctx.translate(centerX - 50, handY);
    ctx.fillStyle = handGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.arc(100, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawPaw(ctx, centerX - 100, bottomY - 20 + poodleYOffset);
  drawPaw(ctx, centerX + 100, bottomY - 20 + poodleYOffset);

  ctx.restore();
}
