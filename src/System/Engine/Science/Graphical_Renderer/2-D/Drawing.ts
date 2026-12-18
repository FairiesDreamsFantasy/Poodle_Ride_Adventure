import { GameState } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import { drawOlgaOlivia } from '@/src/Characters/Poodles/Olga-Olivia_Jospehs/Animations';

/**
 * 2D Canvas rendering utilities (Engine/Science/Graphical_Renderer/2-D/Drawing).
 */

export function draw2DView(ctx: CanvasRenderingContext2D, width: number, height: number, state: GameState) {
  ctx.save();
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(0, 0, width, height);

  const currentDims = PlaceResolverGeneralEngine.getDimensions(state.area);
  const scaleX = width / Math.max(1, currentDims.width);
  const scaleY = height / Math.max(1, currentDims.height);

  // Draw Grid
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 1;
  for (let x = 0; x <= currentDims.width; x += 200) {
    ctx.beginPath();
    ctx.moveTo(x * scaleX, 0);
    ctx.lineTo(x * scaleX, height);
    ctx.stroke();
  }
  for (let y = 0; y <= currentDims.height; y += 200) {
    ctx.beginPath();
    ctx.moveTo(0, y * scaleY);
    ctx.lineTo(width, y * scaleY);
    ctx.stroke();
  }

  // Draw Poodle (Olga-Olivia uses her dedicated isolated 2-D non-elegant animation renderer)
  if (state.ridingAnimal === 'Olga-Olivia') {
    drawOlgaOlivia(ctx, state.gridX * scaleX, state.gridY * scaleY, state, false);
  } else {
    ctx.fillStyle = '#ff69b4';
    ctx.beginPath();
    ctx.arc(state.gridX * scaleX, state.gridY * scaleY, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw direction indicator
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(state.gridX * scaleX, state.gridY * scaleY);
  const dirX = state.direction === 'East' ? 20 : state.direction === 'West' ? -20 : 0;
  const dirY = state.direction === 'South' ? 20 : state.direction === 'North' ? -20 : 0;
  ctx.lineTo(state.gridX * scaleX + dirX, state.gridY * scaleY + dirY);
  ctx.stroke();

  // Label
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(`2D MODE: ${state.area} (${Math.floor(state.gridX)}, ${Math.floor(state.gridY)})`, 20, 30);

  ctx.restore();
}
