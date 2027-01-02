/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Building_Blocks/Ceiling/index.tsx
 *
 * Finalized, Flattened Canonical Architectural Ceiling Building Block.
 * Consolidates Ceiling Colors, Patterns, Textures, Vaulted/Coffered Geometry,
 * Trigonometric Animation Engine, 2-D Canvas Renderer, 3-D/Spherical Projection,
 * Polygons, Pixelations, GeneralCeilingRenderer, and Crafted Ceilings into one module.
 */
import React, { useEffect, useRef, useState } from 'react';

// ============================================================================
// 1. Color, Pattern & Texture Palettes
// ============================================================================

export interface CeilingColor {
  id: string;
  name: string;
  hex: string;
  description: string;
}

export interface CeilingPattern {
  id: string;
  name: string;
  type: 'coffered' | 'vaulted' | 'geometric' | 'beams' | 'smooth' | 'stars' | 'tudor';
  description: string;
  repeatInterval: number; // feet
  gridLineColor: string;
}

export interface CeilingTexture {
  id: string;
  name: string;
  finish: 'satin' | 'matte' | 'gloss' | 'brushed' | 'grain';
  roughness: number;
  bumpScale: number;
  reflectionColor: string;
}

export const CEILING_COLORS: CeilingColor[] = [
  {
    id: 'color_alabaster_white',
    name: 'Alabaster Ivory White',
    hex: '#FAFAF7',
    description: 'A traditional warm architectural off-white.',
  },
  {
    id: 'color_royal_pink',
    name: 'Royal Poodle Pink',
    hex: '#FCE4EC',
    description: 'A luxurious soft pastel pink representing primary character spaces.',
  },
  {
    id: 'color_emperor_gold',
    name: 'Rose Gold Celestial',
    hex: '#D4AF37',
    description: 'An elegant imperial gold leaf hue.',
  },
  {
    id: 'color_twilight_slate',
    name: 'Twilight Midnight Slate',
    hex: '#111827',
    description: 'A deep blue-black sky suitable for starry night atmospheres.',
  },
  {
    id: 'color_cream_marigold',
    name: 'Cream Marigold Dust',
    hex: '#FFFDE7',
    description: 'A slender, bright, warm cream reflecting marigold sunlight.',
  },
];

export const CEILING_PATTERNS: CeilingPattern[] = [
  {
    id: 'pattern_smooth_plaster',
    name: 'Smooth Royal Plaster',
    type: 'smooth',
    description: 'A clean, high-contrast flat plaster finish that disperses light evenly.',
    repeatInterval: 0,
    gridLineColor: 'rgba(255, 255, 255, 0.1)',
  },
  {
    id: 'pattern_coffered_rose',
    name: 'Rose Gold Coffered Panels',
    type: 'coffered',
    description: 'An elegant grid of recessed square panels trimmed with subtle rose gold lining.',
    repeatInterval: 10,
    gridLineColor: 'rgba(184, 134, 11, 0.4)',
  },
  {
    id: 'pattern_vaulted_beams',
    name: 'Exposed Cedar Beams',
    type: 'beams',
    description: 'Heavy rustic cedar structural beams running longitudinally across the space.',
    repeatInterval: 12,
    gridLineColor: 'rgba(139, 69, 19, 0.5)',
  },
  {
    id: 'pattern_celestial_night',
    name: 'Celestial Star Map',
    type: 'stars',
    description: 'A deep twilight canvas adorned with glowing star maps and golden constellations.',
    repeatInterval: 20,
    gridLineColor: 'rgba(255, 255, 255, 0.3)',
  },
  {
    id: 'pattern_tudor_lattice',
    name: 'Tudor Diamond Lattice',
    type: 'tudor',
    description: 'Traditional ornamental cross-beams creating a beautiful diamond plaster grid.',
    repeatInterval: 8,
    gridLineColor: 'rgba(40, 40, 40, 0.6)',
  },
];

export const CEILING_TEXTURES: CeilingTexture[] = [
  {
    id: 'texture_satin_matte',
    name: 'Satin Plaster Finish',
    finish: 'satin',
    roughness: 0.7,
    bumpScale: 0.1,
    reflectionColor: 'rgba(255, 255, 255, 0.1)',
  },
  {
    id: 'texture_gold_leaf',
    name: 'Polished Gold Leaf Coating',
    finish: 'brushed',
    roughness: 0.2,
    bumpScale: 0.15,
    reflectionColor: 'rgba(255, 215, 0, 0.4)',
  },
  {
    id: 'texture_grain_cedar',
    name: 'Grainy Cedar Wood Plank',
    finish: 'grain',
    roughness: 0.85,
    bumpScale: 0.4,
    reflectionColor: 'rgba(100, 50, 20, 0.05)',
  },
  {
    id: 'texture_gloss_lacquer',
    name: 'Glossy Celestial Lacquer',
    finish: 'gloss',
    roughness: 0.15,
    bumpScale: 0.02,
    reflectionColor: 'rgba(173, 216, 230, 0.3)',
  },
];

export const CEILING_PALETTE = {
  colors: CEILING_COLORS,
  patterns: CEILING_PATTERNS,
  textures: CEILING_TEXTURES,
};

// ============================================================================
// 2. Geometry & Animation Math
// ============================================================================

export interface CeilingPoint {
  x: number;
  y: number;
  z: number;
}

export interface CeilingGeometryConfig {
  width: number;
  length: number;
  height: number;
  vaultRise?: number;
  numPanelsX?: number;
  numPanelsY?: number;
}

export function calculateVaultedZ(
  x: number,
  _y: number,
  config: CeilingGeometryConfig
): number {
  const { height, width, vaultRise = 0 } = config;
  if (vaultRise <= 0) return height;
  const midX = width / 2;
  const normalizedDist = (x - midX) / midX;
  const heightOffset = vaultRise * (1 - normalizedDist * normalizedDist);
  return height + heightOffset;
}

export function generateCofferedPanels(
  config: CeilingGeometryConfig
): { x1: number; y1: number; x2: number; y2: number }[] {
  const { width, length, numPanelsX = 4, numPanelsY = 4 } = config;
  const panels: { x1: number; y1: number; x2: number; y2: number }[] = [];
  const sizeX = width / numPanelsX;
  const sizeY = length / numPanelsY;

  for (let i = 0; i < numPanelsX; i++) {
    for (let j = 0; j < numPanelsY; j++) {
      panels.push({
        x1: i * sizeX + sizeX * 0.1,
        y1: j * sizeY + sizeY * 0.1,
        x2: (i + 1) * sizeX - sizeX * 0.1,
        y2: (j + 1) * sizeY - sizeY * 0.1,
      });
    }
  }
  return panels;
}

export interface CeilingAnimationState {
  pulseFactor: number;
  rotationOffset: number;
  lightIntensity: number;
}

export function calculateCeilingAnimation(
  timestamp: number,
  speedMultiplier: number = 1.0
): CeilingAnimationState {
  const timeSec = (timestamp / 1000) * speedMultiplier;
  const pulseFactor = 0.8 + 0.2 * Math.sin(timeSec * 2.5);
  const rotationOffset = ((timeSec * 0.05 * 180) / Math.PI) % 360;
  const lightIntensity = 0.95 + 0.05 * Math.sin(timeSec * 15) * Math.cos(timeSec * 7);
  return { pulseFactor, rotationOffset, lightIntensity };
}

// ============================================================================
// 3. 2-D, 3-D, Polygon & Pixelation Renderers
// ============================================================================

export interface Ceiling2DProps {
  ctx: CanvasRenderingContext2D;
  x: number;
  y: number;
  width: number;
  height: number;
  config: CeilingGeometryConfig;
  pattern: CeilingPattern;
  color: string;
}

export function drawCeiling2D({
  ctx,
  x,
  y,
  width,
  height,
  config,
  pattern,
  color,
}: Ceiling2DProps) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();

  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);

  if (pattern.type === 'coffered') {
    const panels = generateCofferedPanels(config);
    ctx.strokeStyle = pattern.gridLineColor;
    ctx.lineWidth = 2;
    panels.forEach((p) => {
      ctx.strokeRect(x + p.x1, y + p.y1, p.x2 - p.x1, p.y2 - p.y1);
      ctx.strokeRect(x + p.x1 + 3, y + p.y1 + 3, p.x2 - p.x1 - 6, p.y2 - p.y1 - 6);
    });
  } else if (pattern.type === 'beams') {
    const spacing = 40;
    ctx.fillStyle = 'rgba(139, 69, 19, 0.35)';
    for (let currentX = x + spacing; currentX < x + width; currentX += spacing) {
      ctx.fillRect(currentX - 5, y, 10, height);
    }
  } else if (pattern.type === 'stars') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (let i = 0; i < 40; i++) {
      const starX = x + ((Math.sin(i * 927) + 1) / 2) * width;
      const starY = y + ((Math.cos(i * 382) + 1) / 2) * height;
      const size = i % 3 === 0 ? 2 : 1;
      ctx.fillRect(starX, starY, size, size);
    }
  }

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, width, height);
  ctx.restore();
}

export interface Camera3D {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  fov: number;
}

export function project3DPoint(
  point: CeilingPoint,
  camera: Camera3D,
  screenWidth: number,
  screenHeight: number,
  useSpherical: boolean = false
): { x: number; y: number; scale: number; visible: boolean } {
  const dx = point.x - camera.x;
  const dy = point.y - camera.y;
  const dz = point.z - camera.z;

  const yawRad = (camera.yaw * Math.PI) / 180;
  const pitchRad = (camera.pitch * Math.PI) / 180;

  const rx = dx * Math.cos(yawRad) - dy * Math.sin(yawRad);
  const ry = dx * Math.sin(yawRad) + dy * Math.cos(yawRad);

  const rz = dz * Math.cos(pitchRad) - rx * Math.sin(pitchRad);
  const finalX = rx * Math.cos(pitchRad) + dz * Math.sin(pitchRad);
  const finalY = ry;
  const finalZ = rz;

  if (finalZ <= 0) {
    return { x: 0, y: 0, scale: 0, visible: false };
  }

  const scale = camera.fov / finalZ;
  if (useSpherical) {
    const dist2D = Math.sqrt(finalX * finalX + finalY * finalY);
    const theta = Math.atan2(finalY, finalX);
    const sphericalRadius = Math.sin(dist2D / 2000) * 1000;
    const sx = screenWidth / 2 + sphericalRadius * Math.cos(theta) * scale;
    const sy = screenHeight / 2 + sphericalRadius * Math.sin(theta) * scale;
    return { x: sx, y: sy, scale, visible: true };
  }

  const sx = screenWidth / 2 + finalX * scale;
  const sy = screenHeight / 2 - finalY * scale;
  return {
    x: sx,
    y: sy,
    scale,
    visible: sx >= 0 && sx <= screenWidth && sy >= 0 && sy <= screenHeight,
  };
}

export interface CeilingPolygon {
  points: { x: number; y: number }[];
  color: string;
  borderColor?: string;
  opacity?: number;
}

export interface CeilingPolygonsProps {
  polygons: CeilingPolygon[];
  width: number;
  height: number;
}

export const CeilingPolygons: React.FC<CeilingPolygonsProps> = ({ polygons, width, height }) => (
  <svg
    width={width}
    height={height}
    viewBox={`0 0 ${width} ${height}`}
    className="absolute top-0 left-0 pointer-events-none"
    id="ceiling-polygons-svg"
  >
    {polygons.map((poly, idx) => (
      <polygon
        key={`ceiling-poly-${idx}`}
        points={poly.points.map((p) => `${p.x},${p.y}`).join(' ')}
        fill={poly.color}
        stroke={poly.borderColor || 'transparent'}
        strokeWidth={1}
        opacity={poly.opacity ?? 1}
      />
    ))}
  </svg>
);

export interface CeilingPixelationProps {
  color: string;
  gridLineColor: string;
  width: number;
  height: number;
  pixelSize?: number;
}

export const CeilingPixelation: React.FC<CeilingPixelationProps> = ({
  color,
  gridLineColor,
  width,
  height,
  pixelSize = 4,
}) => {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = color;
    ctx.fillRect(0, 0, width, height);

    const cols = Math.ceil(width / pixelSize);
    const rows = Math.ceil(height / pixelSize);
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        if ((c + r) % 2 === 0) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
          ctx.fillRect(c * pixelSize, r * pixelSize, pixelSize, pixelSize);
        } else if ((c * r) % 3 === 0) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
          ctx.fillRect(c * pixelSize, r * pixelSize, pixelSize, pixelSize);
        }
      }
    }
    ctx.strokeStyle = gridLineColor;
    ctx.lineWidth = pixelSize;
    ctx.strokeRect(0, 0, width, height);
  }, [color, gridLineColor, width, height, pixelSize]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="image-render-pixelated border border-white/10"
      id="ceiling-pixelation-canvas"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};

// ============================================================================
// 4. GeneralCeilingRenderer & Crafted Ceilings
// ============================================================================

export interface GeneralCeilingProps {
  width: number;
  height: number;
  patternId?: string;
  textureId?: string;
  colorId?: string;
  renderMode?: '2D' | 'Pixel' | 'Polygon';
  isAnimated?: boolean;
}

export const GeneralCeilingRenderer: React.FC<GeneralCeilingProps> = ({
  width,
  height,
  patternId = 'pattern_smooth_plaster',
  colorId = 'color_alabaster_white',
  renderMode = '2D',
  isAnimated = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [animState, setAnimState] = useState<CeilingAnimationState>({
    pulseFactor: 1,
    rotationOffset: 0,
    lightIntensity: 1,
  });

  const activeColor = CEILING_PALETTE.colors.find((c) => c.id === colorId) || CEILING_PALETTE.colors[0];
  const activePattern = CEILING_PALETTE.patterns.find((p) => p.id === patternId) || CEILING_PALETTE.patterns[0];

  const config: CeilingGeometryConfig = {
    width,
    length: height,
    height: 10,
    vaultRise: activePattern.type === 'vaulted' ? 4 : 0,
    numPanelsX: 6,
    numPanelsY: 6,
  };

  useEffect(() => {
    if (!isAnimated) return;
    let animFrame: number;
    const tick = (now: number) => {
      setAnimState(calculateCeilingAnimation(now, 1.2));
      animFrame = requestAnimationFrame(tick);
    };
    animFrame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animFrame);
  }, [isAnimated]);

  useEffect(() => {
    if (renderMode !== '2D') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let renderColor = activeColor.hex;
    if (isAnimated) {
      const r = parseInt(renderColor.slice(1, 3), 16);
      const g = parseInt(renderColor.slice(3, 5), 16);
      const b = parseInt(renderColor.slice(5, 7), 16);
      renderColor = `rgb(${Math.min(255, Math.floor(r * animState.pulseFactor))}, ${Math.min(255, Math.floor(g * animState.pulseFactor))}, ${Math.min(255, Math.floor(b * animState.pulseFactor))})`;
    }

    drawCeiling2D({
      ctx,
      x: 0,
      y: 0,
      width,
      height,
      config,
      pattern: activePattern,
      color: renderColor,
    });
  }, [width, height, activeColor, activePattern, renderMode, isAnimated, animState]);

  const getPolygonData = (): CeilingPolygon[] => {
    const polygons: CeilingPolygon[] = [];
    const stepX = width / 4;
    const stepY = height / 4;
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const shadeFactor = ((i + j) % 2 === 0 ? 0.95 : 0.85) * (isAnimated ? animState.pulseFactor : 1.0);
        polygons.push({
          points: [
            { x: i * stepX + 5, y: j * stepY + 5 },
            { x: (i + 1) * stepX - 5, y: j * stepY + 5 },
            { x: (i + 1) * stepX - 5, y: (j + 1) * stepY - 5 },
            { x: i * stepX + 5, y: (j + 1) * stepY - 5 },
          ],
          color: `rgba(${Math.floor(250 * shadeFactor)}, ${Math.floor(240 * shadeFactor)}, ${Math.floor(230 * shadeFactor)}, 0.8)`,
          borderColor: activePattern.gridLineColor,
          opacity: 0.9,
        });
      }
    }
    return polygons;
  };

  return (
    <div
      className="relative flex items-center justify-center overflow-hidden"
      style={{ width, height }}
      id={`ceiling-container-${patternId}`}
    >
      {renderMode === '2D' && (
        <canvas ref={canvasRef} width={width} height={height} className="block absolute top-0 left-0" />
      )}
      {renderMode === 'Pixel' && (
        <div className="absolute top-0 left-0 w-full h-full">
          <CeilingPixelation color={activeColor.hex} gridLineColor={activePattern.gridLineColor} width={width} height={height} pixelSize={6} />
        </div>
      )}
      {renderMode === 'Polygon' && (
        <div className="absolute top-0 left-0 w-full h-full bg-stone-900">
          <CeilingPolygons polygons={getPolygonData()} width={width} height={height} />
        </div>
      )}
      {activePattern.type === 'coffered' && (
        <div
          className="absolute z-10 w-8 h-8 rounded-full border border-yellow-500/50 bg-stone-950/80 flex items-center justify-center shadow-lg transition-all"
          style={{ transform: `scale(${isAnimated ? animState.lightIntensity : 1})` }}
        >
          <div className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
        </div>
      )}
    </div>
  );
};

export interface CraftedCeilingDefinition {
  id: string;
  name: string;
  type: 'Skylight_Glass' | 'High_Beamed_Wood' | 'Open_Sky_Perimeter';
  height: number;
}

export const CRAFTED_CEILING: Record<string, CraftedCeilingDefinition> = {
  FoyerHighSkylight: {
    id: 'foyer_high_skylight',
    name: 'Foyer High Octagonal Skylight Ceiling',
    type: 'Skylight_Glass',
    height: 45,
  },
  MeditationBeamedCeiling: {
    id: 'meditation_beamed_ceiling',
    name: 'Meditation Hall Exposed Timber Beams',
    type: 'High_Beamed_Wood',
    height: 40,
  },
};

export const CEILING_REGISTRY = {
  palette: CEILING_PALETTE,
  crafted: CRAFTED_CEILING,
  defaultColorId: 'color_alabaster_white',
  defaultPatternId: 'pattern_smooth_plaster',
  defaultTextureId: 'texture_satin_matte',
};

export default CEILING_REGISTRY;
