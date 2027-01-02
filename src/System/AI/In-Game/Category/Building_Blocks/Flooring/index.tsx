/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Building_Blocks/Flooring/index.tsx
 *
 * Scientific In-Game AI Engine for Architectural Rugs & Carpets Building Blocks.
 * Separates permanent built-in architectural rugs & wall-to-wall carpets from
 * portable/room-placed itemized rugs (System/Items/Objects/Rugs).
 */
import type { LightingCondition } from '@/src/System/AI/In-Game/Category/Building_Blocks/Tiles';

export interface ArchitecturalCarpetSpec {
  readonly id: string;
  readonly name: string;
  readonly pile: 'Low' | 'Medium' | 'High';
  readonly colorDay: string;
  readonly colorEvening: string;
  readonly colorNight: string;
  readonly trimColor: string;
}

export interface ArchitecturalRugSpec {
  readonly id: string;
  readonly name: string;
  readonly shape: 'Rectangle' | 'Round' | 'Oval';
  readonly kind: 'Architectural';
  readonly colorDay: string;
  readonly colorEvening: string;
  readonly colorNight: string;
  readonly accentColor: string;
  readonly pattern?: string;
}

export const CANONICAL_ARCHITECTURAL_CARPETS: Readonly<Record<string, ArchitecturalCarpetSpec>> = {
  plush_carpet_cream: {
    id: 'plush_carpet_cream',
    name: 'Plush Carpet (Cream)',
    pile: 'Medium',
    colorDay: '#FFF9C4',
    colorEvening: '#C2BA86',
    colorNight: '#5E583D',
    trimColor: '#D4AF37',
  },
  mezzanine_crimson_carpet: {
    id: 'mezzanine_crimson_carpet',
    name: 'Southwest Mezzanine Velvet Carpet',
    pile: 'High',
    colorDay: '#7F1D1D',
    colorEvening: '#581515',
    colorNight: '#310C0C',
    trimColor: '#D4AF37',
  },
  library_emerald_carpet: {
    id: 'library_emerald_carpet',
    name: 'Meditation Library Sound-Dampening Carpet',
    pile: 'Medium',
    colorDay: '#1F4E3D',
    colorEvening: '#16382B',
    colorNight: '#0C2119',
    trimColor: '#C9A227',
  },
};

export const CANONICAL_ARCHITECTURAL_RUGS: Readonly<Record<string, ArchitecturalRugSpec>> = {
  garden_rug_pink: {
    id: 'garden_rug_pink',
    name: 'Garden Rug (Pink)',
    shape: 'Round',
    kind: 'Architectural',
    colorDay: '#F8BBD0',
    colorEvening: '#B57B91',
    colorNight: '#5C3747',
    accentColor: '#FFFFFF',
    pattern: 'White Roses',
  },
  central_rug_green: {
    id: 'central_rug_green',
    name: 'Central Rug (Forest Green)',
    shape: 'Round',
    kind: 'Architectural',
    colorDay: '#228B22',
    colorEvening: '#186218',
    colorNight: '#0D3B0D',
    accentColor: '#FFF8DC',
    pattern: 'Daisy Border',
  },
  playground_floral_rug_green: {
    id: 'playground_floral_rug_green',
    name: 'Grand Playground Built-In Floral Rug (Forest Green)',
    shape: 'Rectangle',
    kind: 'Architectural',
    colorDay: '#228B22',
    colorEvening: '#176117',
    colorNight: '#0C380C',
    accentColor: 'rgba(255, 255, 255, 0.34)',
    pattern: 'Five-Petal Meadow Flowers',
  },
  arcade_gold_runner: {
    id: 'arcade_gold_runner',
    name: 'Grand Arcade Gold-Trimmed Ceremonial Runner',
    shape: 'Rectangle',
    kind: 'Architectural',
    colorDay: '#1E5631',
    colorEvening: '#143D23',
    colorNight: '#0A2213',
    accentColor: '#D4AF37',
    pattern: 'Royal Gold Trim',
  },
};

export class BuildingBlockFlooringAI {
  public static resolveCarpetColor(carpetId: string, lighting: LightingCondition): string {
    const spec = CANONICAL_ARCHITECTURAL_CARPETS[carpetId] ?? CANONICAL_ARCHITECTURAL_CARPETS.plush_carpet_cream;
    if (lighting === 'Night') return spec.colorNight;
    if (lighting === 'Evening') return spec.colorEvening;
    return spec.colorDay;
  }

  public static resolveArchitecturalRugColor(rugId: string, lighting: LightingCondition): {
    primary: string;
    accent: string;
  } {
    const spec = CANONICAL_ARCHITECTURAL_RUGS[rugId] ?? CANONICAL_ARCHITECTURAL_RUGS.central_rug_green;
    const primary =
      lighting === 'Night' ? spec.colorNight : lighting === 'Evening' ? spec.colorEvening : spec.colorDay;
    return { primary, accent: spec.accentColor };
  }
}
