/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Visuals/Hybrid/VisualSettingsAI.ts
 *
 * Scientific Visual Settings Policy & Pipeline Resolver.
 * Translates every Visual Setting ('Auto', '2D', 'Simulated3D', 'Vintage3D',
 * '3D', 'Hybrid', '3DPlus', 'Super3D', 'Active3D') into deterministic
 * hardware-aware rendering parameters without hardcoded CanvasRenderer branches.
 */

export type VisualPreferenceMode =
  | 'Auto'
  | '2D'
  | 'Simulated3D'
  | 'Vintage3D'
  | '3D'
  | 'Hybrid'
  | '3DPlus'
  | 'Super3D'
  | 'Active3D';

export interface ResolvedVisualPipelineConfig {
  readonly mode: VisualPreferenceMode;
  readonly effectivePipeline: '2D' | '3D' | 'Hybrid' | 'Simulated3D' | 'Vintage3D';
  readonly pixelRatio: number;
  readonly use3DPoodleModels: boolean;
  readonly enablePolygonOverlay: boolean;
  readonly polygonWireframeAlpha: number;
  readonly polygonFacetAlpha: number;
  readonly enablePixelationPass: boolean;
  readonly pixelationMode: 'Simulated3D' | 'Vintage3D' | 'Hybrid' | null;
  readonly enableHybridBlueprintInset: boolean;
  readonly enableBloom: boolean;
  readonly enableSuperDetail: boolean;
}

export interface VisualHardwareProfile {
  readonly isLegacy: boolean;
  readonly maxDPR: number;
}

export function resolveVisualPipelineConfig(
  visualPrefs: VisualPreferenceMode,
  statePixelRatio: number,
  hw: VisualHardwareProfile
): ResolvedVisualPipelineConfig {
  switch (visualPrefs) {
    case '2D':
      return {
        mode: '2D',
        effectivePipeline: '2D',
        pixelRatio: 1,
        use3DPoodleModels: false,
        enablePolygonOverlay: false,
        polygonWireframeAlpha: 0,
        polygonFacetAlpha: 0,
        enablePixelationPass: false,
        pixelationMode: null,
        enableHybridBlueprintInset: false,
        enableBloom: false,
        enableSuperDetail: false,
      };
    case 'Simulated3D':
      return {
        mode: 'Simulated3D',
        effectivePipeline: 'Simulated3D',
        pixelRatio: 0.5,
        use3DPoodleModels: false,
        enablePolygonOverlay: false,
        polygonWireframeAlpha: 0,
        polygonFacetAlpha: 0,
        enablePixelationPass: true,
        pixelationMode: 'Simulated3D',
        enableHybridBlueprintInset: false,
        enableBloom: false,
        enableSuperDetail: false,
      };
    case 'Vintage3D':
      return {
        mode: 'Vintage3D',
        effectivePipeline: 'Vintage3D',
        pixelRatio: 0.65,
        use3DPoodleModels: false,
        enablePolygonOverlay: true,
        polygonWireframeAlpha: 0.14,
        polygonFacetAlpha: 0.05,
        enablePixelationPass: true,
        pixelationMode: 'Vintage3D',
        enableHybridBlueprintInset: false,
        enableBloom: false,
        enableSuperDetail: false,
      };
    case 'Hybrid':
      return {
        mode: 'Hybrid',
        effectivePipeline: 'Hybrid',
        pixelRatio: hw.isLegacy ? 0.85 : 1,
        use3DPoodleModels: true,
        enablePolygonOverlay: true,
        polygonWireframeAlpha: 0.24,
        polygonFacetAlpha: 0.06,
        enablePixelationPass: true,
        pixelationMode: 'Hybrid',
        enableHybridBlueprintInset: true,
        enableBloom: false,
        enableSuperDetail: false,
      };
    case '3DPlus':
      return {
        mode: '3DPlus',
        effectivePipeline: '3D',
        pixelRatio: 1.2,
        use3DPoodleModels: true,
        enablePolygonOverlay: true,
        polygonWireframeAlpha: 0.12,
        polygonFacetAlpha: 0.08,
        enablePixelationPass: false,
        pixelationMode: null,
        enableHybridBlueprintInset: false,
        enableBloom: true,
        enableSuperDetail: false,
      };
    case 'Super3D':
      return {
        mode: 'Super3D',
        effectivePipeline: '3D',
        pixelRatio: 1.5,
        use3DPoodleModels: true,
        enablePolygonOverlay: true,
        polygonWireframeAlpha: 0.16,
        polygonFacetAlpha: 0.10,
        enablePixelationPass: false,
        pixelationMode: null,
        enableHybridBlueprintInset: false,
        enableBloom: true,
        enableSuperDetail: true,
      };
    case 'Active3D':
    case '3D':
      return {
        mode: visualPrefs,
        effectivePipeline: '3D',
        pixelRatio: 1,
        use3DPoodleModels: true,
        enablePolygonOverlay: true,
        polygonWireframeAlpha: 0.10,
        polygonFacetAlpha: 0.05,
        enablePixelationPass: false,
        pixelationMode: null,
        enableHybridBlueprintInset: false,
        enableBloom: false,
        enableSuperDetail: false,
      };
    case 'Auto':
    default: {
      const autoPixelRatio = hw.isLegacy ? 0.75 : Math.max(0.5, statePixelRatio || 1);
      return {
        mode: 'Auto',
        effectivePipeline: hw.isLegacy ? 'Hybrid' : '3D',
        pixelRatio: autoPixelRatio,
        use3DPoodleModels: !hw.isLegacy,
        enablePolygonOverlay: !hw.isLegacy,
        polygonWireframeAlpha: hw.isLegacy ? 0 : 0.08,
        polygonFacetAlpha: hw.isLegacy ? 0 : 0.04,
        enablePixelationPass: hw.isLegacy,
        pixelationMode: hw.isLegacy ? 'Hybrid' : null,
        enableHybridBlueprintInset: false,
        enableBloom: false,
        enableSuperDetail: false,
      };
    }
  }
}
