/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React, { useEffect, useRef } from 'react';

/**
 * System/Theme/Interstitial_Ad_Specific/AI_Generated_Dynamic/General/index.tsx
 *
 * Dynamic Interstitial Ad Canvas Renderer calibrated directly from the active
 * AI-Generated arena's palette, gentle glow, and spatial architecture
 * (e.g., The Great Garden's flowing constructed river & giant flowers,
 * Rasta-Cave's carved tunnel arches & gentle lantern glow, or any Gemini arena).
 */

export interface DynamicAIGeneratedAdTheme {
  arenaId: number;
  arenaName: string;
  arenaTheme: string;
  completedLevels: number;
  nextLevelNumber: number;
  configurationProfile: string;
  realWorldInspiration?: string;
  skyColor: string;
  horizonColor: string;
  gentleGlowColor: string;
  hasFlowingRiverBelowPath?: boolean;
  hasLargeFlowers?: boolean;
  hasSeriesOfPlants?: boolean;
  hasMeaningfulCarvings?: boolean;
  isTunnelLike?: boolean;
  scenery: string[];
}

export interface AIGeneratedDynamicCanvasProps {
  dynamicTheme?: DynamicAIGeneratedAdTheme;
}

export const AIGeneratedDynamicCanvas: React.FC<AIGeneratedDynamicCanvasProps> = ({ dynamicTheme }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const sky = dynamicTheme?.skyColor || '#134E4A';
    const horizon = dynamicTheme?.horizonColor || '#6EE7B7';
    const glow = dynamicTheme?.gentleGlowColor || '#A7F3D0';
    const seed = (dynamicTheme?.arenaId ?? 1) * 73 + (dynamicTheme?.nextLevelNumber ?? 1) * 19;

    // 1. Dynamic sky-to-horizon atmosphere gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, sky);
    bgGrad.addColorStop(0.7, horizon);
    bgGrad.addColorStop(1, '#090D16');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Soft ambient gentle glow halo
    const radial = ctx.createRadialGradient(w * 0.5, h * 0.42, 30, w * 0.5, h * 0.42, w * 0.52);
    radial.addColorStop(0, `${glow}55`);
    radial.addColorStop(0.5, `${glow}1E`);
    radial.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, w, h);

    // 3. Rasta-Cave tunnel vault arches, meaningful carved reliefs, and gentle lantern lights
    if (dynamicTheme?.isTunnelLike || dynamicTheme?.hasMeaningfulCarvings) {
      for (let i = 0; i < 6; i++) {
        const inset = i * 52;
        ctx.strokeStyle = i % 2 === 0 ? `${glow}55` : 'rgba(255, 224, 150, 0.25)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.65, Math.max(80, w * 0.48 - inset), Math.PI, 0);
        ctx.stroke();
      }
      // Carved geometric stone reliefs along left & right cavern flanks
      ctx.strokeStyle = `${glow}66`;
      ctx.lineWidth = 2;
      for (let row = 0; row < 5; row++) {
        const cy = 110 + row * 90;
        for (const cx of [70, w - 70]) {
          ctx.beginPath();
          ctx.moveTo(cx, cy - 18);
          ctx.lineTo(cx + 16, cy);
          ctx.lineTo(cx, cy + 18);
          ctx.lineTo(cx - 16, cy);
          ctx.closePath();
          ctx.stroke();
          // Recessed gentle glow light beside carving
          const lamp = ctx.createRadialGradient(cx, cy, 2, cx, cy, 34);
          lamp.addColorStop(0, `${glow}CC`);
          lamp.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = lamp;
          ctx.beginPath();
          ctx.arc(cx, cy, 34, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 4. The Great Garden: flowing constructed river beneath connecting path & large glowing flowers
    if (dynamicTheme?.hasFlowingRiverBelowPath) {
      const riverGrad = ctx.createLinearGradient(0, h * 0.68, w, h * 0.92);
      riverGrad.addColorStop(0, '#0284C7');
      riverGrad.addColorStop(0.5, '#38BDF8');
      riverGrad.addColorStop(1, '#0EA5E9');
      ctx.fillStyle = riverGrad;
      ctx.fillRect(0, h * 0.72, w, h * 0.28);

      // Animated-look deterministic water ripples
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
      ctx.lineWidth = 2;
      for (let r = 0; r < 14; r++) {
        const ry = h * 0.75 + r * 11;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 40) {
          const wy = ry + Math.sin((x + seed + r * 27) * 0.03) * 4;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }

      // Elevated connecting stone bridge path spanning across the river
      ctx.fillStyle = 'rgba(214, 211, 209, 0.78)';
      ctx.fillRect(0, h * 0.63, w, 34);
      ctx.strokeStyle = glow;
      ctx.lineWidth = 2;
      ctx.strokeRect(0, h * 0.63, w, 34);
    }

    if (dynamicTheme?.hasLargeFlowers || dynamicTheme?.hasSeriesOfPlants) {
      const blossomCount = dynamicTheme?.hasLargeFlowers ? 7 : 5;
      for (let i = 0; i < blossomCount; i++) {
        const fx = (w / (blossomCount + 1)) * (i + 1);
        const fy = h * 0.56 + ((i % 2) * 32 - 16);
        const radius = dynamicTheme?.hasLargeFlowers ? 32 + (i % 3) * 10 : 18 + (i % 2) * 6;

        // Soft floral bioluminescent halo
        const fGlow = ctx.createRadialGradient(fx, fy, 4, fx, fy, radius * 1.9);
        fGlow.addColorStop(0, `${glow}AA`);
        fGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = fGlow;
        ctx.beginPath();
        ctx.arc(fx, fy, radius * 1.9, 0, Math.PI * 2);
        ctx.fill();

        // Petals
        ctx.fillStyle = i % 2 === 0 ? `${glow}CC` : 'rgba(249, 168, 212, 0.78)';
        for (let p = 0; p < 6; p++) {
          const angle = (p * Math.PI * 2) / 6;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(angle) * (radius * 0.45), fy + Math.sin(angle) * (radius * 0.45), radius * 0.34, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(fx, fy, radius * 0.24, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. Gentle atmospheric shimmer motes tailored to the arena seed
    for (let m = 0; m < 28; m++) {
      const mx = ((seed * (m + 3) * 41) % (w - 40)) + 20;
      const my = ((seed * (m + 7) * 29) % (h - 60)) + 30;
      const mr = 2 + (m % 4);
      ctx.fillStyle = `${glow}99`;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [dynamicTheme]);

  return (
    <canvas
      ref={canvasRef}
      width={960}
      height={600}
      className="absolute inset-0 w-full h-full object-cover -z-10 opacity-45 pointer-events-none"
    />
  );
};
