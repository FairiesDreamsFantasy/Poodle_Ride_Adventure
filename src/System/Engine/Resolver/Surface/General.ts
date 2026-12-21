/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Engine/Resolver/Surface/General.ts
 *
 * Coordinate-aware 64-bit Surface Resolver Engine.
 * Eliminates hardcoded surface arrays by resolving surface + substrate physics
 * dynamically at (areaId, x, y), including layered rugs/carpets and AI-generated arenas.
 */

import { AREA_SURFACE_BLUEPRINTS, AreaSurfaceBlueprint, SurfaceShapeSpec } from './Data';
import { SurfaceImpactResonance, SurfaceAcousticResonanceProfile, SynthSurfaceType } from '@/src/System/Engine/Science/Acoustics';
import { resolveFlooringMaterialSpec } from '@/src/System/Registry/Building_Blocks/Flooring';
import { ArenaRegistryConfig } from '@/src/System/Registry/AI/In-Game/Category/Arena';

export interface ResolvedSurfaceContext {
  areaId: string;
  x: number;
  y: number;
  primarySurfaceId: string;
  substrateSurfaceId?: string;
  substrateCoupling: number;
  subZoneId?: string;
  subZoneLabel?: string;
  isLayered: boolean;
  isHardSurface: boolean;
  isTextileSurface: boolean;
  synthSurfaceType: SynthSurfaceType;
  flooringMaterialLabel: string;
  acousticProfile: SurfaceAcousticResonanceProfile;
}

const dynamicArenaSurfaces = new Map<string, AreaSurfaceBlueprint>();

function isPointInsideShape(x: number, y: number, shape: SurfaceShapeSpec): boolean {
  if (shape.kind === 'rect') {
    return x >= shape.xMin && x <= shape.xMax && y >= shape.yMin && y <= shape.yMax;
  }
  if (shape.kind === 'circle') {
    const dx = x - shape.centerX;
    const dy = y - shape.centerY;
    return dx * dx + dy * dy <= shape.radius * shape.radius;
  }
  const rx = Math.max(1e-6, shape.rx);
  const ry = Math.max(1e-6, shape.ry);
  const nx = (x - shape.centerX) / rx;
  const ny = (y - shape.centerY) / ry;
  return nx * nx + ny * ny <= 1.0;
}

function mapMaterialToSurfaceId(material?: string, areaId?: string): string {
  const mat = (material || '').toLowerCase().replace(/[\s-]+/g, '_');
  if (mat === 'ceramictile' || mat === 'ceramic_tile' || mat === 'ceramic' || mat === 'tile') return 'ceramic_tile';
  if (mat === 'marble') return 'marble';
  if (mat === 'cowhide_rug') return 'cowhide_rug';
  if (mat === 'tatami') return 'tatami';
  if (mat === 'rug') return 'rug';
  if (mat === 'carpet') return 'carpet';
  if (mat === 'hardwood') return 'hardwood';
  if (mat === 'wood') return 'wood';
  if (mat === 'deck') return 'deck';
  if (mat === 'slate') return 'slate';
  if (mat === 'basalt') return 'basalt';
  if (mat === 'limestone') return 'limestone';
  if (mat === 'granite') return 'granite';
  if (mat === 'stone') return 'stone';
  if (mat === 'brick') return 'brick';
  if (mat === 'cobblestone') return 'cobblestone';
  if (mat === 'asphalt') return 'asphalt';
  if (mat === 'concrete') return 'concrete';
  if (mat === 'metal_grate') return 'metal_grate';
  if (mat === 'grass') return 'grass';
  if (mat === 'soil') return 'soil';
  if (mat === 'dirt') return 'dirt';
  if (mat === 'gravel') return 'gravel';
  if (mat === 'mulch') return 'mulch';
  if (mat === 'moss') return 'moss';
  if (mat === 'peat') return 'peat';
  if (mat === 'silt') return 'silt';
  if (mat === 'sand') return 'sand';
  if (mat === 'snow') return 'snow';
  if (mat === 'ice') return 'ice';

  const id = (areaId || '').toLowerCase();
  if (id === 'simulatedgardenarea' || id === 'simulated_garden_area') return 'ceramic_tile';
  if (id.includes('pixelgardengallop')) return 'grass';
  if (id.includes('garden') && !id.includes('simulated')) return 'dirt';
  if (id.includes('storybook')) return 'hardwood';
  if (id.includes('cave') || id.includes('castle')) return 'stone';
  if (id.includes('street') || id.includes('asphalt')) return 'asphalt';
  if (id.includes('sidewalk') || id.includes('concrete')) return 'concrete';
  return 'hardwood';
}

export class SurfaceResolverEngine {
  public static registerDynamicArenaSurface(areaId: string, blueprint: AreaSurfaceBlueprint): void {
    // Selector House is permanently locked to ceramic_tile
    if (areaId === 'SelectorHouse' || areaId === 'Selector_House') {
      return;
    }
    dynamicArenaSurfaces.set(areaId, blueprint);
  }

  public static resolveBlueprint(areaId: string): AreaSurfaceBlueprint {
    if (areaId === 'SelectorHouse' || areaId === 'Selector_House') {
      return AREA_SURFACE_BLUEPRINTS[areaId];
    }

    const exact = AREA_SURFACE_BLUEPRINTS[areaId];
    if (exact) return exact;

    const dynamic = dynamicArenaSurfaces.get(areaId);
    if (dynamic) return dynamic;

    const regDef = ArenaRegistryConfig.areas.find((a) => a.id === areaId);
    if (regDef) {
      return {
        areaId: regDef.id,
        primarySurfaceId: mapMaterialToSurfaceId(regDef.material, regDef.id),
        isOutdoor: regDef.isOutdoor,
      };
    }

    return {
      areaId: areaId || 'Foyer',
      primarySurfaceId: mapMaterialToSurfaceId(undefined, areaId),
      isOutdoor: false,
    };
  }

  public static resolve(areaId: string, x: number = 0, y: number = 0): ResolvedSurfaceContext {
    const safeX = Number.isFinite(x) ? x : 0;
    const safeY = Number.isFinite(y) ? y : 0;
    const blueprint = this.resolveBlueprint(areaId);

    let topSurface = blueprint.primarySurfaceId;
    let substrateSurface = blueprint.substrateSurfaceId;
    let substrateCoupling = blueprint.substrateCoupling ?? 0.2;
    let subZoneId: string | undefined;
    let subZoneLabel: string | undefined;

    if (!blueprint.locked && blueprint.subZones && blueprint.subZones.length > 0) {
      for (const zone of blueprint.subZones) {
        if (isPointInsideShape(safeX, safeY, zone.shape)) {
          topSurface = zone.topSurfaceId;
          substrateSurface = zone.substrateSurfaceId ?? blueprint.primarySurfaceId;
          substrateCoupling = zone.substrateCoupling;
          subZoneId = zone.id;
          subZoneLabel = zone.label;
          break;
        }
      }
    }

    const materialSpec = resolveFlooringMaterialSpec(topSurface);
    const acousticProfile = substrateSurface
      ? SurfaceImpactResonance.getLayeredProfile(topSurface, substrateSurface, substrateCoupling)
      : SurfaceImpactResonance.getProfile(topSurface);

    const isHardSurface = acousticProfile.isHardSurface && acousticProfile.restitution >= 0.32;
    const isTextileSurface =
      !isHardSurface &&
      Boolean(acousticProfile.isTextile || SurfaceImpactResonance.isTextileSurface(topSurface));
    const synthSurfaceType: SynthSurfaceType = isHardSurface
      ? 'hard'
      : isTextileSurface
      ? 'carpet'
      : 'soft';

    return {
      areaId: blueprint.areaId,
      x: safeX,
      y: safeY,
      primarySurfaceId: topSurface,
      substrateSurfaceId: substrateSurface,
      substrateCoupling,
      subZoneId,
      subZoneLabel,
      isLayered: Boolean(substrateSurface),
      isHardSurface,
      isTextileSurface,
      synthSurfaceType,
      flooringMaterialLabel: materialSpec.label,
      acousticProfile,
    };
  }
}
