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

function inferPhysicalSubstrate(
  primarySurfaceId: string,
  isOutdoor: boolean
): { substrateSurfaceId?: string; substrateCoupling: number } {
  const profile = SurfaceImpactResonance.getProfile(primarySurfaceId);
  if (profile.isTextile) {
    return { substrateSurfaceId: isOutdoor ? 'wood' : 'hardwood', substrateCoupling: 0.26 };
  }
  if (!profile.isHardSurface) {
    if (primarySurfaceId === 'soil' || primarySurfaceId === 'peat' || primarySurfaceId === 'silt') {
      return { substrateSurfaceId: undefined, substrateCoupling: 0.18 };
    }
    return { substrateSurfaceId: 'soil', substrateCoupling: 0.24 };
  }
  if (primarySurfaceId === 'stone' || primarySurfaceId === 'concrete' || primarySurfaceId === 'granite' || primarySurfaceId === 'basalt') {
    return { substrateSurfaceId: undefined, substrateCoupling: 0.14 };
  }
  return {
    substrateSurfaceId: isOutdoor ? 'concrete' : 'stone',
    substrateCoupling: 0.16,
  };
}

function mapMaterialToSurfaceId(material?: string, areaId?: string): string {
  if (material && material.trim().length > 0) {
    return SurfaceImpactResonance.normalizeSurfaceId(material);
  }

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
      const primarySurfaceId = mapMaterialToSurfaceId(regDef.material, regDef.id);
      const inferred = inferPhysicalSubstrate(primarySurfaceId, regDef.isOutdoor);
      return {
        areaId: regDef.id,
        primarySurfaceId,
        substrateSurfaceId: inferred.substrateSurfaceId,
        substrateCoupling: inferred.substrateCoupling,
        isOutdoor: regDef.isOutdoor,
      };
    }

    const fallbackSurface = mapMaterialToSurfaceId(undefined, areaId);
    const inferred = inferPhysicalSubstrate(fallbackSurface, false);
    return {
      areaId: areaId || 'Foyer',
      primarySurfaceId: fallbackSurface,
      substrateSurfaceId: inferred.substrateSurfaceId,
      substrateCoupling: inferred.substrateCoupling,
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
