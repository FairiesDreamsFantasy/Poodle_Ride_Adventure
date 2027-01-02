/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { GameState } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import { drawOlgaOlivia } from '@/src/Characters/Poodles/Olga-Olivia_Jospehs/Animations';
import { resolveManorVisualSuite } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ManorVisualSuiteRegistry';
import { ensureAllManorVisualSuitesRegistered } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D/RegisterAllManorVisualSuites';
import { drawSimulatedGardenArea2D } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Simulated_Garden_Area/Animations/2-D/index';
import { drawFloorFoyer2D } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Floor_Foyer';
import { drawSkyFoyer2D } from '@/src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Sky_Foyer';
import { drawLivingQuarters2D } from '@/src/Arena/Manorsville/Rasta-Manor/Employees_Living_Quarters';

/**
 * 2D Canvas rendering utilities (Engine/Science/Graphical_Renderer/2-D/Drawing).
 * Renders each area's fortified scientific 2-D architectural blueprint while
 * preserving Floor Foyer, Simulated Garden Area, Sky Foyer, Employees' Living Quarters,
 * and Olga-Olivia's isolated 2-D art.
 */
export function draw2DView(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number = 0
) {
  ensureAllManorVisualSuitesRegistered();

  ctx.save();
  const suite = resolveManorVisualSuite(state.area);

  // Preserve artisanal handcrafted 2-D masterpieces where specifically authored
  if (state.area === 'SimulatedGardenArea') {
    drawSimulatedGardenArea2D(ctx, width, height, Math.min(width, height) / 600, time);
  } else if (state.area === 'Foyer' && state.level === 'Sky') {
    drawSkyFoyer2D(ctx, width, height, Math.min(width, height) / 600, time, state);
  } else if (state.area === 'Foyer') {
    drawFloorFoyer2D(ctx, width, height, state, time);
  } else if (state.area === 'EmployeesLivingQuarters') {
    drawLivingQuarters2D(ctx, width, height, state, time);
  } else {
    suite.twoD.render(ctx, width, height, state, time);
  }

  // Overlay isolated Olga-Olivia 2-D character rendering when she is the active mount
  if (state.ridingAnimal === 'Olga-Olivia') {
    const currentDims = PlaceResolverGeneralEngine.getDimensions(state.area);
    const pos = suite.twoD.transformWorldToCanvas(
      state.gridX,
      state.gridY,
      currentDims.width,
      currentDims.height,
      width,
      height,
      Math.max(16, Math.round(Math.min(width, height) * 0.06))
    );
    drawOlgaOlivia(ctx, pos.x, pos.y, state, false);
  }

  ctx.restore();
}
