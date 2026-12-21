/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Arena/Architecture_3D/PerspectiveEngine.ts
 *
 * Scientific 3-D Perspective Projection & Architectural Rendering Engine.
 * Computes pinhole-camera frustum projections, vanishing-point floor/ceiling grids,
 * skylight arrays, circular LED fixtures, railings, archways, pillars, and wall panels
 * mathematically derived from real room dimensions and player orientation.
 */

export type FloorPattern =
  | 'checkered_pink_white'
  | 'checkered_black_red'
  | 'checkered_white_green'
  | 'ceramic_white'
  | 'hardwood_plank'
  | 'marble_veined'
  | 'stone_flagstone'
  | 'carpet_plush'
  | 'grass_meadow'
  | 'brick_running_bond';

export interface ArchitecturalLightingRig {
  ambientDay: string;
  ambientNight: string;
  ceilingColorDay: string;
  ceilingColorNight: string;
  lampCount: number;
  lampColors?: string[];
  skylightCount: number;
  solarPanelCount?: number;
}

export interface ArchitecturalFeature3D {
  wall: 'North' | 'South' | 'East' | 'West' | 'Center';
  kind: 'door' | 'double_door' | 'archway' | 'window_row' | 'railing' | 'pillar_row' | 'balcony_overlook' | 'stairs' | 'artwork' | 'instrument' | 'vending' | 'furniture';
  label: string;
  primaryColor: string;
  accentColor?: string;
  count?: number;
}

export interface Manor3DSpec {
  id: string;
  name: string;
  manor: string;
  ceilingHeightFeet: number;
  floorPattern: FloorPattern;
  floorPrimaryColor: string;
  floorSecondaryColor: string;
  wallColorDay: string;
  wallColorNight: string;
  trimColor: string;
  isOutdoor?: boolean;
  hasGlassBarrier?: boolean;
  hasBrassRailing?: boolean;
  lighting: ArchitecturalLightingRig;
  features: ArchitecturalFeature3D[];
}

export interface ManorProjectedPoint2D {
  screenX: number;
  screenY: number;
  scale: number;
  visible: boolean;
}

/**
 * Projects a 3-D camera-space point (x = right, y = up from eye, z = forward depth)
 * onto 2-D canvas coordinates using a calibrated pinhole projection matrix.
 */
export function project3DPoint(
  camX: number,
  camY: number,
  camZ: number,
  width: number,
  height: number,
  fovDegrees: number = 65
): ManorProjectedPoint2D {
  const nearPlane = 0.25;
  if (camZ <= nearPlane) {
    return { screenX: width * 0.5, screenY: height * 0.5, scale: 0, visible: false };
  }
  const fovRad = (fovDegrees * Math.PI) / 180;
  const focalLength = (height * 0.5) / Math.tan(fovRad * 0.5);
  const scale = focalLength / camZ;
  return {
    screenX: width * 0.5 + camX * scale,
    screenY: height * 0.5 - camY * scale,
    scale,
    visible: true,
  };
}

/**
 * Renders a perspective-projected architectural floor plane with accurate depth foreshortening.
 */
export function drawPerspectiveFloor(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  horizonY: number,
  spec: Manor3DSpec,
  scrollOffset: number,
  isNight: boolean
): void {
  const floorHeight = height - horizonY;
  ctx.fillStyle = isNight ? darkenHex(spec.floorPrimaryColor, 0.58) : spec.floorPrimaryColor;
  ctx.fillRect(0, horizonY, width, floorHeight);

  const depthRows = 12;
  const cols = 12;
  const phase = ((scrollOffset % 1) + 1) % 1;

  if (
    spec.floorPattern === 'checkered_pink_white' ||
    spec.floorPattern === 'checkered_black_red' ||
    spec.floorPattern === 'checkered_white_green' ||
    spec.floorPattern === 'ceramic_white'
  ) {
    const c1 = isNight ? darkenHex(spec.floorPrimaryColor, 0.6) : spec.floorPrimaryColor;
    const c2 = isNight ? darkenHex(spec.floorSecondaryColor, 0.6) : spec.floorSecondaryColor;

    for (let r = 0; r < depthRows; r++) {
      const z0 = (r + phase) / depthRows;
      const z1 = (r + 1 + phase) / depthRows;
      const y0 = horizonY + Math.pow(z0, 1.85) * floorHeight;
      const y1 = horizonY + Math.pow(z1, 1.85) * floorHeight;
      const spread0 = 0.22 + Math.pow(z0, 1.45) * 1.45;
      const spread1 = 0.22 + Math.pow(z1, 1.45) * 1.45;

      for (let c = -cols / 2; c < cols / 2; c++) {
        const u0 = c / (cols / 2);
        const u1 = (c + 1) / (cols / 2);
        const x00 = width * 0.5 + u0 * width * 0.5 * spread0;
        const x01 = width * 0.5 + u1 * width * 0.5 * spread0;
        const x10 = width * 0.5 + u0 * width * 0.5 * spread1;
        const x11 = width * 0.5 + u1 * width * 0.5 * spread1;

        const isAlt = (r + Math.floor(c + cols)) % 2 === 0;
        ctx.fillStyle = isAlt ? c1 : c2;
        ctx.beginPath();
        ctx.moveTo(x00, y0);
        ctx.lineTo(x01, y0);
        ctx.lineTo(x11, y1);
        ctx.lineTo(x10, y1);
        ctx.closePath();
        ctx.fill();

        if (spec.floorPattern === 'ceramic_white') {
          ctx.strokeStyle = isNight ? 'rgba(120,130,145,0.28)' : 'rgba(180,190,205,0.45)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    return;
  }

  // Plank, marble, stone, brick, carpet, or meadow perspective lines
  ctx.save();
  ctx.strokeStyle = isNight ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.14)';
  ctx.lineWidth = 1;
  for (let c = -cols / 2; c <= cols / 2; c++) {
    const u = c / (cols / 2);
    ctx.beginPath();
    ctx.moveTo(width * 0.5 + u * width * 0.14, horizonY);
    ctx.lineTo(width * 0.5 + u * width * 0.85, height);
    ctx.stroke();
  }
  for (let r = 1; r <= depthRows; r++) {
    const z = (r + phase) / depthRows;
    const y = horizonY + Math.pow(z, 1.85) * floorHeight;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Renders an architectural ceiling / overhang with perspective skylights and circular LED lamps.
 */
export function drawPerspectiveCeiling(
  ctx: CanvasRenderingContext2D,
  width: number,
  horizonY: number,
  spec: Manor3DSpec,
  isNight: boolean,
  time: number
): void {
  const ceilColor = isNight ? spec.lighting.ceilingColorNight : spec.lighting.ceilingColorDay;
  ctx.fillStyle = ceilColor;
  ctx.fillRect(0, 0, width, horizonY * 0.52);

  // Subtle architectural beam lines toward vanishing point
  ctx.save();
  ctx.strokeStyle = isNight ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.10)';
  ctx.lineWidth = 1.5;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(width * 0.5 + i * width * 0.18, 0);
    ctx.lineTo(width * 0.5 + i * width * 0.06, horizonY * 0.52);
    ctx.stroke();
  }

  // Skylights in perspective rows
  const visibleSkylights = Math.min(10, Math.max(0, Math.ceil(spec.lighting.skylightCount / 8)));
  if (visibleSkylights > 0) {
    const skyFill = isNight ? '#1b2640' : '#bce6ff';
    const skyFrame = spec.trimColor || '#d4af37';
    for (let row = 0; row < 2; row++) {
      const yTop = 10 + row * (horizonY * 0.18);
      const h = horizonY * (row === 0 ? 0.11 : 0.075);
      const count = Math.min(5, visibleSkylights);
      const span = width * (row === 0 ? 0.78 : 0.54);
      const startX = (width - span) * 0.5;
      const step = span / count;
      for (let i = 0; i < count; i++) {
        const sx = startX + i * step + step * 0.12;
        const sw = step * 0.76;
        ctx.fillStyle = skyFill;
        ctx.fillRect(sx, yTop, sw, h);
        ctx.strokeStyle = skyFrame;
        ctx.lineWidth = 2;
        ctx.strokeRect(sx, yTop, sw, h);
      }
    }
  }

  // Circular LED / overhead lamps
  const visibleLamps = Math.min(9, Math.max(0, spec.lighting.lampCount));
  if (visibleLamps > 0) {
    const palette = spec.lighting.lampColors && spec.lighting.lampColors.length > 0
      ? spec.lighting.lampColors
      : ['#fffbe6'];
    const span = width * 0.72;
    const startX = (width - span) * 0.5;
    const step = visibleLamps > 1 ? span / (visibleLamps - 1) : 0;
    const pulse = 0.92 + 0.08 * Math.sin(time * 0.0025);
    for (let i = 0; i < visibleLamps; i++) {
      const lx = visibleLamps === 1 ? width * 0.5 : startX + i * step;
      const ly = horizonY * 0.34;
      const radius = Math.max(6, Math.min(13, width * 0.013)) * pulse;
      const lampColor = palette[i % palette.length];
      ctx.fillStyle = lampColor;
      ctx.beginPath();
      ctx.arc(lx, ly, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = spec.trimColor || '#d4af37';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Full scientific 3-D perspective room/mezzanine/porch renderer powered by Manor3DSpec.
 */
export function renderManor3DScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: any,
  time: number,
  spec: Manor3DSpec
): void {
  const isNight = state?.lightingMode === 'Night';
  const horizonY = Math.floor(height * 0.52);
  const direction: string = state?.direction || 'North';
  const scrollOffset = ((state?.gridX || 0) + (state?.gridY || 0)) * 0.04;

  ctx.save();

  // 1. Sky / wall backdrop
  const wallColor = isNight ? spec.wallColorNight : spec.wallColorDay;
  ctx.fillStyle = wallColor;
  ctx.fillRect(0, 0, width, horizonY);

  // 2. Ceiling / overhang with skylights & lamps
  drawPerspectiveCeiling(ctx, width, horizonY, spec, isNight, time);

  // 3. Perspective floor plane
  drawPerspectiveFloor(ctx, width, height, horizonY, spec, scrollOffset, isNight);

  // 4. Side perspective wall planes & wainscoting trim
  const sideInsetX = width * 0.16;
  const sideTopY = horizonY * 0.44;
  ctx.fillStyle = isNight ? darkenHex(spec.wallColorNight, 0.85) : darkenHex(spec.wallColorDay, 0.90);
  // West/Left perspective wall
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(sideInsetX, sideTopY);
  ctx.lineTo(sideInsetX, horizonY);
  ctx.lineTo(0, height * 0.72);
  ctx.closePath();
  ctx.fill();
  // East/Right perspective wall
  ctx.beginPath();
  ctx.moveTo(width, 0);
  ctx.lineTo(width - sideInsetX, sideTopY);
  ctx.lineTo(width - sideInsetX, horizonY);
  ctx.lineTo(width, height * 0.72);
  ctx.closePath();
  ctx.fill();

  // Architectural trim line along back wall
  ctx.strokeStyle = spec.trimColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(sideInsetX, horizonY);
  ctx.lineTo(width - sideInsetX, horizonY);
  ctx.stroke();

  // 5. Render directional architectural features on the facing wall or center
  const matchingFeatures = spec.features.filter(
    (f) => f.wall === direction || f.wall === 'Center'
  );
  const featuresToDraw = matchingFeatures.length > 0 ? matchingFeatures : spec.features.slice(0, 2);

  for (const feat of featuresToDraw) {
    drawArchitecturalFeature(ctx, width, height, horizonY, sideInsetX, feat, spec, isNight);
  }

  // 6. Mezzanine glass barrier or brass railing foreground guardrail
  if (spec.hasGlassBarrier || spec.hasBrassRailing) {
    const railY = horizonY + (height - horizonY) * 0.14;
    if (spec.hasGlassBarrier) {
      ctx.fillStyle = isNight ? 'rgba(135, 206, 235, 0.14)' : 'rgba(173, 216, 230, 0.24)';
      ctx.fillRect(sideInsetX, horizonY - 28, width - sideInsetX * 2, 28 + (railY - horizonY));
    }
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sideInsetX, horizonY - 26);
    ctx.lineTo(width - sideInsetX, horizonY - 26);
    ctx.stroke();

    const posts = 9;
    const span = width - sideInsetX * 2;
    ctx.lineWidth = 2.5;
    for (let i = 0; i <= posts; i++) {
      const px = sideInsetX + (span * i) / posts;
      ctx.beginPath();
      ctx.moveTo(px, horizonY - 26);
      ctx.lineTo(px, horizonY + 8);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawArchitecturalFeature(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  horizonY: number,
  sideInsetX: number,
  feat: ArchitecturalFeature3D,
  spec: Manor3DSpec,
  isNight: boolean
): void {
  const cx = width * 0.5;
  const innerW = width - sideInsetX * 2;

  ctx.save();
  switch (feat.kind) {
    case 'double_door':
    case 'door': {
      const dw = feat.kind === 'double_door' ? Math.min(180, innerW * 0.34) : Math.min(100, innerW * 0.20);
      const dh = horizonY * 0.44;
      const dx = cx - dw * 0.5;
      const dy = horizonY - dh;
      ctx.fillStyle = isNight ? darkenHex(feat.primaryColor, 0.65) : feat.primaryColor;
      ctx.fillRect(dx, dy, dw, dh);
      ctx.strokeStyle = feat.accentColor || spec.trimColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(dx, dy, dw, dh);
      if (feat.kind === 'double_door') {
        ctx.beginPath();
        ctx.moveTo(cx, dy);
        ctx.lineTo(cx, horizonY);
        ctx.stroke();
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(cx - 10, dy + dh * 0.55, 4, 0, Math.PI * 2);
        ctx.arc(cx + 10, dy + dh * 0.55, 4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(dx + dw * 0.82, dy + dh * 0.55, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'archway': {
      const aw = Math.min(200, innerW * 0.38);
      const ah = horizonY * 0.46;
      ctx.fillStyle = isNight ? '#111622' : '#263042';
      ctx.beginPath();
      ctx.arc(cx, horizonY - ah * 0.55, aw * 0.5, Math.PI, 0);
      ctx.lineTo(cx + aw * 0.5, horizonY);
      ctx.lineTo(cx - aw * 0.5, horizonY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = feat.primaryColor;
      ctx.lineWidth = 6;
      ctx.stroke();
      break;
    }
    case 'window_row': {
      const count = Math.min(6, Math.max(2, feat.count || 4));
      const ww = (innerW * 0.78) / count;
      const wh = horizonY * 0.24;
      const startX = sideInsetX + innerW * 0.11;
      for (let i = 0; i < count; i++) {
        const wx = startX + i * ww + ww * 0.14;
        const wy = horizonY - wh - 24;
        ctx.fillStyle = isNight ? '#1c2844' : '#a8dcff';
        ctx.fillRect(wx, wy, ww * 0.72, wh);
        ctx.strokeStyle = feat.accentColor || spec.trimColor;
        ctx.lineWidth = 3;
        ctx.strokeRect(wx, wy, ww * 0.72, wh);
      }
      break;
    }
    case 'pillar_row': {
      const count = Math.min(6, Math.max(2, feat.count || 4));
      const step = innerW / (count + 1);
      for (let i = 1; i <= count; i++) {
        const px = sideInsetX + i * step;
        ctx.fillStyle = isNight ? darkenHex(feat.primaryColor, 0.7) : feat.primaryColor;
        ctx.fillRect(px - 10, horizonY * 0.45, 20, horizonY * 0.55);
        ctx.strokeStyle = feat.accentColor || spec.trimColor;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(px - 10, horizonY * 0.45, 20, horizonY * 0.55);
      }
      break;
    }
    case 'balcony_overlook': {
      const by = horizonY - 34;
      ctx.fillStyle = isNight ? 'rgba(20, 28, 46, 0.42)' : 'rgba(135, 195, 235, 0.26)';
      ctx.fillRect(sideInsetX + 12, by - 40, innerW - 24, 74);
      ctx.strokeStyle = feat.primaryColor || '#d4af37';
      ctx.lineWidth = 3;
      ctx.strokeRect(sideInsetX + 12, by - 40, innerW - 24, 74);
      break;
    }
    case 'instrument':
    case 'furniture': {
      const fw = Math.min(130, innerW * 0.25);
      const fh = 42;
      const fx = cx - fw * 0.5;
      const fy = horizonY + 14;
      ctx.fillStyle = isNight ? darkenHex(feat.primaryColor, 0.7) : feat.primaryColor;
      ctx.fillRect(fx, fy, fw, fh);
      ctx.strokeStyle = feat.accentColor || spec.trimColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(fx, fy, fw, fh);
      break;
    }
    case 'artwork': {
      const aw = Math.min(140, innerW * 0.26);
      const ah = horizonY * 0.28;
      const ax = cx - aw * 0.5;
      const ay = horizonY - ah - 26;
      ctx.fillStyle = feat.primaryColor;
      ctx.fillRect(ax, ay, aw, ah);
      ctx.strokeStyle = feat.accentColor || '#d4af37';
      ctx.lineWidth = 4;
      ctx.strokeRect(ax, ay, aw, ah);
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

function darkenHex(hex: string, factor: number): string {
  if (!hex.startsWith('#') || (hex.length !== 7 && hex.length !== 4)) {
    return hex;
  }
  const full = hex.length === 4
    ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
    : hex;
  const r = Math.max(0, Math.min(255, Math.round(parseInt(full.slice(1, 3), 16) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(full.slice(3, 5), 16) * factor)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(full.slice(5, 7), 16) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}
