/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Arena/Architecture_3D/Architectural2DEngine.ts
 *
 * Scientific 2-D Architectural Blueprint & Orthographic Rendering Engine.
 * Uses 2-D affine matrix transforms and damped gait oscillations from
 * System/AI/In-Game/Category/Visuals/Animations/2-D/General to render true
 * top-down floor plans, floor tile patterns, doorways, archways, railings,
 * pillars, skylights, LED lighting arrays, and live orientation vectors.
 */

import {
  createRotation2D,
  createTranslation2D,
  multiplyAffine2D,
  transformPoint2D,
  computeDampedOscillation,
} from '@/src/System/AI/In-Game/Category/Visuals/Animations/2-D/General/index.tsx';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import { Manor3DSpec, ArchitecturalFeature3D } from './PerspectiveEngine';

export interface ScientificManor2DModule {
  readonly name: string;
  readonly spec: Manor3DSpec;
  readonly projection: 'orthographic-top-down';
  readonly tileScaleFeet: number;
  transformWorldToCanvas: (
    worldX: number,
    worldY: number,
    areaWidth: number,
    areaHeight: number,
    canvasWidth: number,
    canvasHeight: number,
    paddingPx?: number
  ) => { x: number; y: number };
  computeRiderHeadingVector: (
    rotationDeg: number,
    lengthPx?: number
  ) => { dx: number; dy: number };
  render: (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: any,
    time?: number
  ) => void;
}

function draw2DFloorPattern(
  ctx: CanvasRenderingContext2D,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  spec: Manor3DSpec,
  isNight: boolean
): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(rx, ry, rw, rh);
  ctx.clip();

  ctx.fillStyle = spec.floorPrimaryColor;
  ctx.fillRect(rx, ry, rw, rh);

  const cellSize = Math.max(12, Math.min(32, Math.round(Math.min(rw, rh) / 14)));
  const cols = Math.ceil(rw / cellSize);
  const rows = Math.ceil(rh / cellSize);

  if (
    spec.floorPattern === 'checkered_pink_white' ||
    spec.floorPattern === 'checkered_black_red' ||
    spec.floorPattern === 'checkered_white_green'
  ) {
    ctx.fillStyle = spec.floorSecondaryColor;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if ((r + c) % 2 === 1) {
          ctx.fillRect(rx + c * cellSize, ry + r * cellSize, cellSize, cellSize);
        }
      }
    }
  } else if (spec.floorPattern === 'hardwood_plank') {
    ctx.strokeStyle = spec.floorSecondaryColor;
    ctx.lineWidth = 1;
    const plankH = Math.max(8, Math.round(cellSize * 0.55));
    for (let y = ry; y <= ry + rh; y += plankH) {
      ctx.beginPath();
      ctx.moveTo(rx, y);
      ctx.lineTo(rx + rw, y);
      ctx.stroke();
    }
  } else if (spec.floorPattern === 'brick_running_bond') {
    ctx.strokeStyle = spec.floorSecondaryColor;
    ctx.lineWidth = 1;
    const bh = Math.max(8, Math.round(cellSize * 0.5));
    const bw = bh * 2;
    for (let row = 0; row * bh < rh; row++) {
      const y = ry + row * bh;
      ctx.beginPath();
      ctx.moveTo(rx, y);
      ctx.lineTo(rx + rw, y);
      ctx.stroke();
      const offset = (row % 2) * (bw * 0.5);
      for (let x = rx + offset; x < rx + rw; x += bw) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, Math.min(ry + rh, y + bh));
        ctx.stroke();
      }
    }
  } else if (spec.floorPattern === 'ceramic_white' || spec.floorPattern === 'marble_veined' || spec.floorPattern === 'stone_flagstone') {
    ctx.strokeStyle = spec.floorSecondaryColor;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1;
    for (let c = 0; c <= cols; c++) {
      ctx.beginPath();
      ctx.moveTo(rx + c * cellSize, ry);
      ctx.lineTo(rx + c * cellSize, ry + rh);
      ctx.stroke();
    }
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath();
      ctx.moveTo(rx, ry + r * cellSize);
      ctx.lineTo(rx + rw, ry + r * cellSize);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (spec.floorPattern === 'grass_meadow') {
    ctx.fillStyle = spec.floorSecondaryColor;
    ctx.globalAlpha = 0.25;
    for (let r = 0; r < rows; r += 2) {
      for (let c = (r % 4 === 0 ? 0 : 1); c < cols; c += 2) {
        ctx.beginPath();
        ctx.arc(rx + c * cellSize + cellSize * 0.5, ry + r * cellSize + cellSize * 0.5, cellSize * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  } else if (spec.floorPattern === 'carpet_plush') {
    ctx.strokeStyle = spec.floorSecondaryColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(rx + 10, ry + 10, Math.max(4, rw - 20), Math.max(4, rh - 20));
  }

  if (isNight) {
    ctx.fillStyle = 'rgba(8, 12, 24, 0.36)';
    ctx.fillRect(rx, ry, rw, rh);
  }
  ctx.restore();
}

function draw2DFeature(
  ctx: CanvasRenderingContext2D,
  feature: ArchitecturalFeature3D,
  rx: number,
  ry: number,
  rw: number,
  rh: number
): void {
  const thickness = Math.max(6, Math.min(12, Math.round(Math.min(rw, rh) * 0.025)));
  const spanW = Math.min(rw * 0.24, 90);
  const spanH = Math.min(rh * 0.24, 90);

  ctx.save();
  ctx.fillStyle = feature.primaryColor;
  ctx.strokeStyle = feature.accentColor || '#ffffff';
  ctx.lineWidth = 2;

  if (feature.wall === 'North') {
    const x = rx + (rw - spanW) * 0.5;
    ctx.fillRect(x, ry - thickness * 0.5, spanW, thickness);
    ctx.strokeRect(x, ry - thickness * 0.5, spanW, thickness);
  } else if (feature.wall === 'South') {
    const x = rx + (rw - spanW) * 0.5;
    ctx.fillRect(x, ry + rh - thickness * 0.5, spanW, thickness);
    ctx.strokeRect(x, ry + rh - thickness * 0.5, spanW, thickness);
  } else if (feature.wall === 'East') {
    const y = ry + (rh - spanH) * 0.5;
    ctx.fillRect(rx + rw - thickness * 0.5, y, thickness, spanH);
    ctx.strokeRect(rx + rw - thickness * 0.5, y, thickness, spanH);
  } else if (feature.wall === 'West') {
    const y = ry + (rh - spanH) * 0.5;
    ctx.fillRect(rx - thickness * 0.5, y, thickness, spanH);
    ctx.strokeRect(rx - thickness * 0.5, y, thickness, spanH);
  } else {
    // Center architectural feature (pillars, instruments, furniture, balcony overlook)
    const count = Math.min(8, Math.max(1, feature.count || 1));
    if (feature.kind === 'pillar_row') {
      for (let i = 0; i < count; i++) {
        const px = rx + rw * ((i + 1) / (count + 1));
        ctx.beginPath();
        ctx.arc(px, ry + rh * 0.3, Math.max(4, thickness * 0.6), 0, Math.PI * 2);
        ctx.arc(px, ry + rh * 0.7, Math.max(4, thickness * 0.6), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (feature.kind === 'balcony_overlook') {
      ctx.strokeStyle = feature.primaryColor;
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(rx + rw * 0.2, ry + rh * 0.2, rw * 0.6, rh * 0.6);
      ctx.setLineDash([]);
    } else {
      const boxW = Math.min(rw * 0.18, 64);
      const boxH = Math.min(rh * 0.14, 42);
      ctx.fillRect(rx + (rw - boxW) * 0.5, ry + (rh - boxH) * 0.5, boxW, boxH);
      ctx.strokeRect(rx + (rw - boxW) * 0.5, ry + (rh - boxH) * 0.5, boxW, boxH);
    }
  }
  ctx.restore();
}

/**
 * Renders a full orthographic 2-D blueprint of any manor room/porch/mezzanine
 * using calibrated affine geometry and live rider/poodle spatial coordinates.
 */
export function renderManor2DBlueprint(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: any,
  spec: Manor3DSpec,
  time: number = 0
): void {
  const isNight = state?.lightingMode === 'Night';
  const padding = Math.max(16, Math.round(Math.min(width, height) * 0.06));
  const rx = padding;
  const ry = padding;
  const rw = Math.max(32, width - padding * 2);
  const rh = Math.max(32, height - padding * 2);

  ctx.save();
  // Outer blueprint backdrop
  ctx.fillStyle = isNight ? '#090d16' : '#181c24';
  ctx.fillRect(0, 0, width, height);

  // Room floor pattern
  draw2DFloorPattern(ctx, rx, ry, rw, rh, spec, isNight);

  // Overhead skylight / LED lamp subtle projection guides
  const lampCount = Math.min(12, Math.max(0, spec.lighting.lampCount));
  if (lampCount > 0) {
    const pulse = 1 + computeDampedOscillation(
      { amplitudePx: 0.08, frequencyHz: 0.5, dampingCoefficient: 0, phaseRad: 0 },
      time
    );
    ctx.save();
    for (let i = 0; i < lampCount; i++) {
      const lx = rx + rw * ((i + 1) / (lampCount + 1));
      const ly = ry + rh * 0.5;
      const radius = Math.max(6, Math.min(20, Math.min(rw, rh) * 0.045)) * pulse;
      const grad = ctx.createRadialGradient(lx, ly, 1, lx, ly, radius * 2.2);
      grad.addColorStop(0, isNight ? 'rgba(255, 240, 180, 0.32)' : 'rgba(255, 255, 255, 0.22)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(lx, ly, radius * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Perimeter architectural walls & brass/glass railings
  ctx.strokeStyle = spec.hasBrassRailing ? '#d4af37' : spec.trimColor;
  ctx.lineWidth = Math.max(3, Math.round(Math.min(rw, rh) * 0.01));
  ctx.strokeRect(rx, ry, rw, rh);

  if (spec.hasGlassBarrier) {
    ctx.strokeStyle = 'rgba(165, 225, 255, 0.72)';
    ctx.lineWidth = 2;
    ctx.strokeRect(rx + 6, ry + 6, Math.max(4, rw - 12), Math.max(4, rh - 12));
  }

  // Architectural features (doors, archways, pillars, balconies, windows)
  for (const feature of spec.features) {
    draw2DFeature(ctx, feature, rx, ry, rw, rh);
  }

  // Live Rider + Poodle position & affine heading arrow
  const dims = PlaceResolverGeneralEngine.getDimensions(state?.area || spec.id);
  const normX = Math.max(0, Math.min(1, (state?.gridX ?? dims.width * 0.5) / Math.max(1, dims.width)));
  // World +Y = North => top of 2-D blueprint
  const normY = Math.max(0, Math.min(1, 1 - (state?.gridY ?? dims.height * 0.5) / Math.max(1, dims.height)));
  const px = rx + normX * rw;
  const py = ry + normY * rh;

  const rotDeg = Number.isFinite(state?.rotation) ? state.rotation : 0;
  const rotRad = (rotDeg * Math.PI) / 180;
  const affine = multiplyAffine2D(createTranslation2D(px, py), createRotation2D(rotRad));
  const tip = transformPoint2D(affine, 0, -Math.max(14, Math.min(28, Math.min(rw, rh) * 0.06)));
  const leftWing = transformPoint2D(affine, -7, 6);
  const rightWing = transformPoint2D(affine, 7, 6);

  ctx.fillStyle = '#ff69b4';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.lineTo(leftWing.x, leftWing.y);
  ctx.lineTo(rightWing.x, rightWing.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle compass legend (N)
  if (width >= 260) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('N', rx + rw * 0.5, Math.max(12, ry - 4));
    ctx.textAlign = 'left';
    ctx.fillText(`${spec.name} [2-D]`, rx + 8, ry + 16);
  }

  ctx.restore();
}

export function createScientificManor2DModule(spec: Manor3DSpec): ScientificManor2DModule {
  return {
    name: `${spec.name} 2-D`,
    spec,
    projection: 'orthographic-top-down',
    tileScaleFeet: 12,
    transformWorldToCanvas: (worldX, worldY, areaWidth, areaHeight, canvasWidth, canvasHeight, paddingPx = 24) => {
      const rw = Math.max(1, canvasWidth - paddingPx * 2);
      const rh = Math.max(1, canvasHeight - paddingPx * 2);
      const nx = Math.max(0, Math.min(1, worldX / Math.max(1, areaWidth)));
      const ny = Math.max(0, Math.min(1, 1 - worldY / Math.max(1, areaHeight)));
      return { x: paddingPx + nx * rw, y: paddingPx + ny * rh };
    },
    computeRiderHeadingVector: (rotationDeg, lengthPx = 22) => {
      const mat = createRotation2D((rotationDeg * Math.PI) / 180);
      const pt = transformPoint2D(mat, 0, -lengthPx);
      return { dx: pt.x, dy: pt.y };
    },
    render: (ctx, width, height, state, time = 0) => {
      renderManor2DBlueprint(ctx, width, height, state, spec, time);
    },
  };
}
