/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Building_Blocks/Skylights/index.tsx
 *
 * Scientific In-Game AI Engine for Architectural Skylights.
 * Computes perspective skylight bay rows (e.g., Floor Foyer's 75 skylights on its
 * solid white ceiling), 2-D orthographic skylight layouts, and sky-tint transmittance.
 */

import { LightingCondition } from '../Tiles';

export interface SkylightSpec {
  readonly id: string;
  readonly name: string;
  readonly totalSkylights: number;
  readonly rowsInView: number;
  readonly columnsPerRow: number;
  readonly frameColorDay: string;
  readonly frameColorNight: string;
  readonly glassDayTop: string;
  readonly glassDayBottom: string;
  readonly glassEvening: string;
  readonly glassNight: string;
}

export interface ProjectedSkylightPane {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly rowIndex: number;
  readonly colIndex: number;
  readonly skyFill: string;
  readonly frameStroke: string;
  readonly sheenAlpha: number;
}

export const CANONICAL_SKYLIGHT_SPECS: Readonly<Record<string, SkylightSpec>> = {
  rasta_manor_foyer_75: {
    id: 'rasta_manor_foyer_75',
    name: 'Rasta-Manor Grand 75-Skylight Array',
    totalSkylights: 75,
    rowsInView: 3,
    columnsPerRow: 5,
    frameColorDay: '#d4af37',
    frameColorNight: '#78663a',
    glassDayTop: '#bfe7ff',
    glassDayBottom: '#e0f4ff',
    glassEvening: '#8fa6c9',
    glassNight: '#121c33',
  },
  manor_standard_skylights: {
    id: 'manor_standard_skylights',
    name: 'Manor Architectural Skylight Array',
    totalSkylights: 24,
    rowsInView: 2,
    columnsPerRow: 4,
    frameColorDay: '#d4af37',
    frameColorNight: '#6b5c37',
    glassDayTop: '#c4e8ff',
    glassDayBottom: '#e6f6ff',
    glassEvening: '#889ec0',
    glassNight: '#131d36',
  },
};

export class BuildingBlockSkylightAI {
  public static getSpec(specId: string): SkylightSpec {
    return CANONICAL_SKYLIGHT_SPECS[specId] ?? CANONICAL_SKYLIGHT_SPECS.manor_standard_skylights;
  }

  /**
   * Computes perspective-projected skylight rectangles receding cleanly toward the horizon.
   */
  public static projectPerspectiveSkylights(
    canvasWidth: number,
    horizonY: number,
    lighting: LightingCondition,
    specId: string = 'rasta_manor_foyer_75',
    customCount?: number
  ): ProjectedSkylightPane[] {
    const baseSpec = this.getSpec(specId);
    const totalCount = customCount ?? baseSpec.totalSkylights;
    if (totalCount <= 0) return [];

    const rows = Math.max(1, Math.min(4, baseSpec.rowsInView));
    const cols = Math.max(2, Math.min(7, baseSpec.columnsPerRow));
    const skyFill =
      lighting === 'Night'
        ? baseSpec.glassNight
        : lighting === 'Evening'
        ? baseSpec.glassEvening
        : baseSpec.glassDayTop;
    const frameStroke = lighting === 'Night' ? baseSpec.frameColorNight : baseSpec.frameColorDay;
    const panes: ProjectedSkylightPane[] = [];

    for (let r = 0; r < rows; r++) {
      // Depth factor 0 (near top of viewport) -> 1 (closer to horizon)
      const depthT = r / Math.max(1, rows);
      const rowSpanRatio = 0.84 - depthT * 0.34;
      const spanWidth = canvasWidth * rowSpanRatio;
      const startX = (canvasWidth - spanWidth) * 0.5;
      const cellW = spanWidth / cols;
      const paneW = cellW * 0.72;
      const paneXOffset = (cellW - paneW) * 0.5;
      const y = 8 + depthT * (horizonY * 0.44);
      const paneH = Math.max(10, horizonY * (0.125 - depthT * 0.032));

      for (let c = 0; c < cols; c++) {
        panes.push({
          x: startX + c * cellW + paneXOffset,
          y,
          width: paneW,
          height: paneH,
          rowIndex: r,
          colIndex: c,
          skyFill,
          frameStroke,
          sheenAlpha: lighting === 'Night' ? 0.12 : 0.28,
        });
      }
    }

    return panes;
  }
}
