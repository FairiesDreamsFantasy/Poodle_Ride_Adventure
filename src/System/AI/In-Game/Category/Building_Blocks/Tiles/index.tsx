/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Building_Blocks/Tiles/index.tsx
 *
 * Scientific In-Game AI Engine for Architectural Tiles.
 * Eliminates hardcoded tile hex values across Manors, Foyers, Kitchens, and
 * Warp Houses by providing calibrated per-tile color identities, Day/Evening/Night/Sky
 * luminance adaptation, and deterministic perspective depth projection.
 */

export type LightingCondition = 'Day' | 'Evening' | 'Night';

export interface CanonicalTileSpec {
  readonly id: string;
  readonly name: string;
  readonly material: 'Ceramic' | 'Porcelain' | 'Hardwood' | 'Marble' | 'Brick' | 'Stone';
  readonly dimensionsFeet: { readonly width: number; readonly height: number; readonly depth: number };
  readonly colorDay: string;
  readonly colorEvening: string;
  readonly colorNight: string;
  readonly colorSkyDay?: string;
  readonly colorSkyEvening?: string;
  readonly colorSkyNight?: string;
  readonly groutColorDay: string;
  readonly groutColorNight: string;
  readonly specularReflectivity: number;
}

export const CANONICAL_TILE_CATALOG: Readonly<Record<string, CanonicalTileSpec>> = {
  ceramic_tile_pink: {
    id: 'ceramic_tile_pink',
    name: 'Pink Glazed Ceramic Tile',
    material: 'Ceramic',
    dimensionsFeet: { width: 2, height: 2, depth: 0.05 },
    colorDay: '#ffb7c5',
    colorEvening: '#993355',
    colorNight: '#883344',
    colorSkyDay: '#ffcce0',
    colorSkyEvening: '#aa3366',
    colorSkyNight: '#993366',
    groutColorDay: 'rgba(180, 140, 155, 0.35)',
    groutColorNight: 'rgba(40, 20, 30, 0.45)',
    specularReflectivity: 0.58,
  },
  ceramic_tile_white: {
    id: 'ceramic_tile_white',
    name: 'White Glazed Ceramic Tile',
    material: 'Ceramic',
    dimensionsFeet: { width: 2, height: 2, depth: 0.05 },
    colorDay: '#ffffff',
    colorEvening: '#555555',
    colorNight: '#444444',
    colorSkyDay: '#ffffff',
    colorSkyEvening: '#5c5c64',
    colorSkyNight: '#4b4b54',
    groutColorDay: 'rgba(180, 190, 205, 0.45)',
    groutColorNight: 'rgba(90, 100, 115, 0.35)',
    specularReflectivity: 0.62,
  },
  ceramic_tile_forest: {
    id: 'ceramic_tile_forest',
    name: 'Forest Green Ceramic Tile',
    material: 'Ceramic',
    dimensionsFeet: { width: 2, height: 2, depth: 0.1 },
    colorDay: '#228b22',
    colorEvening: '#176017',
    colorNight: '#0f3d0f',
    groutColorDay: 'rgba(20, 60, 25, 0.4)',
    groutColorNight: 'rgba(10, 28, 12, 0.5)',
    specularReflectivity: 0.48,
  },
  ceramic_tile_checkered: {
    id: 'ceramic_tile_checkered',
    name: 'Obsidian Black Ceramic Tile',
    material: 'Ceramic',
    dimensionsFeet: { width: 2, height: 2, depth: 0.05 },
    colorDay: '#18181b',
    colorEvening: '#121215',
    colorNight: '#09090b',
    groutColorDay: 'rgba(113, 113, 122, 0.35)',
    groutColorNight: 'rgba(63, 63, 70, 0.35)',
    specularReflectivity: 0.52,
  },
  ceramic_tile_kitchen: {
    id: 'ceramic_tile_kitchen',
    name: 'Kitchen Matte Non-Slip Ceramic Tile',
    material: 'Ceramic',
    dimensionsFeet: { width: 2, height: 2, depth: 0.08 },
    colorDay: '#9ca3af',
    colorEvening: '#6b7280',
    colorNight: '#374151',
    groutColorDay: 'rgba(75, 85, 99, 0.45)',
    groutColorNight: 'rgba(31, 41, 55, 0.55)',
    specularReflectivity: 0.34,
  },
  ceramic_tile_dishwasher: {
    id: 'ceramic_tile_dishwasher',
    name: 'Dishwasher Vitrified Utility Ceramic Tile',
    material: 'Porcelain',
    dimensionsFeet: { width: 2, height: 2, depth: 0.1 },
    colorDay: '#64748b',
    colorEvening: '#475569',
    colorNight: '#1e293b',
    groutColorDay: 'rgba(51, 65, 85, 0.55)',
    groutColorNight: 'rgba(15, 23, 42, 0.6)',
    specularReflectivity: 0.46,
  },
  ceramic_tile_cream: {
    id: 'ceramic_tile_cream',
    name: 'Warm Cream Ceramic Tile',
    material: 'Ceramic',
    dimensionsFeet: { width: 2, height: 2, depth: 0.06 },
    colorDay: '#f5efe6',
    colorEvening: '#b5a897',
    colorNight: '#4a433b',
    groutColorDay: 'rgba(180, 165, 145, 0.4)',
    groutColorNight: 'rgba(70, 62, 54, 0.45)',
    specularReflectivity: 0.54,
  },
  ceramic_tile_gold: {
    id: 'ceramic_tile_gold',
    name: 'Royal Gold Trim Ceramic Tile',
    material: 'Ceramic',
    dimensionsFeet: { width: 2, height: 2, depth: 0.06 },
    colorDay: '#eab308',
    colorEvening: '#a16207',
    colorNight: '#713f12',
    groutColorDay: 'rgba(161, 98, 7, 0.45)',
    groutColorNight: 'rgba(66, 32, 6, 0.55)',
    specularReflectivity: 0.68,
  },
  hardwood_plank: {
    id: 'hardwood_plank',
    name: 'Polished Hardwood Plank',
    material: 'Hardwood',
    dimensionsFeet: { width: 1, height: 8, depth: 0.1 },
    colorDay: '#5d3a1a',
    colorEvening: '#432912',
    colorNight: '#26170a',
    groutColorDay: 'rgba(50, 28, 12, 0.5)',
    groutColorNight: 'rgba(20, 10, 4, 0.6)',
    specularReflectivity: 0.42,
  },
  marble_tile: {
    id: 'marble_tile',
    name: 'Veined Manor Marble Tile',
    material: 'Marble',
    dimensionsFeet: { width: 4, height: 4, depth: 0.1 },
    colorDay: '#e5e7eb',
    colorEvening: '#9ca3af',
    colorNight: '#374151',
    groutColorDay: 'rgba(156, 163, 175, 0.4)',
    groutColorNight: 'rgba(55, 65, 81, 0.5)',
    specularReflectivity: 0.72,
  },
};

export interface PerspectiveFloorBand {
  readonly zIndex: number;
  readonly yTop: number;
  readonly yBottom: number;
  readonly heightPx: number;
}

export class BuildingBlockTileAI {
  public static getTile(tileId: string): CanonicalTileSpec {
    return CANONICAL_TILE_CATALOG[tileId] ?? CANONICAL_TILE_CATALOG.ceramic_tile_white;
  }

  public static getAllTiles(): readonly CanonicalTileSpec[] {
    return Object.values(CANONICAL_TILE_CATALOG);
  }

  public static resolveTileColor(
    tileId: string,
    lighting: LightingCondition,
    isElevatedLevel: boolean = false
  ): string {
    const spec = this.getTile(tileId);
    if (isElevatedLevel) {
      if (lighting === 'Night') return spec.colorSkyNight ?? spec.colorNight;
      if (lighting === 'Evening') return spec.colorSkyEvening ?? spec.colorEvening;
      return spec.colorSkyDay ?? spec.colorDay;
    }
    if (lighting === 'Night') return spec.colorNight;
    if (lighting === 'Evening') return spec.colorEvening;
    return spec.colorDay;
  }

  public static resolveGroutColor(tileId: string, lighting: LightingCondition): string {
    const spec = this.getTile(tileId);
    return lighting === 'Night' ? spec.groutColorNight : spec.groutColorDay;
  }

  /**
   * Computes exact 1/z perspective depth bands for checkered/tiled floors.
   * Always uses full depth resolution (never drops bands in SD mode).
   */
  public static computePerspectiveFloorBands(
    horizonY: number,
    canvasHeight: number,
    depthBands: number = 20,
    perspectiveScale: number = 500
  ): PerspectiveFloorBand[] {
    const bands: PerspectiveFloorBand[] = [];
    const safeBands = Math.max(4, Math.round(depthBands));
    for (let z = safeBands; z > 0; z--) {
      const yTop = horizonY + (1 / z) * perspectiveScale;
      const yBottom = z === 1 ? canvasHeight : horizonY + (1 / (z - 1)) * perspectiveScale;
      bands.push({
        zIndex: z,
        yTop,
        yBottom,
        heightPx: Math.max(0.5, yBottom - yTop),
      });
    }
    return bands;
  }
}
