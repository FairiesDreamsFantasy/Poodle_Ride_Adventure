/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { GameState } from '@/src/System/Engine/Core/Types';
import { CourseGraphEngine } from '@/src/System/Engine/Computer_Science/Course_Graph';
import { drawArenaStart } from '@/src/Arena/Do_You_Remember_This/Segment_1/Start';
import { drawArenaPath } from '@/src/Arena/Do_You_Remember_This/Segment_1/Path';
import { drawArenaGoal } from '@/src/Arena/Do_You_Remember_This/Segment_1/Goal';

export interface Segment1Props {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  state: GameState;
  time: number;
}

export function drawSegment1(ctx: CanvasRenderingContext2D, width: number, height: number, state: GameState, time: number): void {
  const s = state.pathDistanceFeet ?? 0;
  const bounds = CourseGraphEngine.getZoneBounds(state.area) ?? CourseGraphEngine.getZoneBounds('Do_You_Remember_This');
  const startZoneEnd = bounds?.startZoneLength ?? 750;
  const goalZoneStart = bounds?.goalZoneStart ?? 14250;

  if (s < startZoneEnd) {
    drawArenaStart(ctx, width, height, state, time);
  } else if (s >= goalZoneStart) {
    drawArenaGoal(ctx, width, height, state, time);
  } else {
    drawArenaPath(ctx, width, height, state, time);
  }
}
