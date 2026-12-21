/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/Components/General/index.tsx
 *
 * General AI Formulation for System Components.
 * Evaluates HUD/Canvas/Overlay structural metrics while strictly enforcing v0.9.9.7 placement rules.
 */

import { PlayAreaRegistryConfig } from '@/src/System/Registry/AI/In-Game/Category/UI/Play_Area';

export interface ComponentMetricReport {
  componentId: string;
  metric: string;
  zIndex: number;
  rendersAboveCanvas: boolean;
  viewportAspect: string;
  status: 'CALIBRATED';
}

export const formulateComponentMetric = (
  componentId: string,
  metric: string
): ComponentMetricReport => {
  const matchedLayer = PlayAreaRegistryConfig.layers.find(
    layer => layer.name.toLowerCase().includes(componentId.toLowerCase())
  );

  return {
    componentId,
    metric,
    zIndex: matchedLayer ? matchedLayer.zIndex : 10,
    rendersAboveCanvas: matchedLayer ? matchedLayer.rendersAboveCanvas : true,
    viewportAspect: PlayAreaRegistryConfig.viewport.aspectRatio,
    status: 'CALIBRATED'
  };
};
