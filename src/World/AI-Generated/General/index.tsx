import { GameState } from '@/src/System/Engine/Core/Types';
import { SmartArenaRamDisk } from '@/src/System/AI/External/Gemini/Smart_Arenas/RamDisk';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place/General';
import { ArenaStyle, WorldLineupMetadata } from '@/src/World/General';

export interface AIGeneratedLevelProps {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  state: GameState;
  time: number;
}

export const AI_GENERATED_WORLD_CONFIG: WorldLineupMetadata = {
  worldId: 'AI-Generated',
  worldNumber: 'AI',
  worldName: 'AI-Generated Smart Arenas',
  kind: 'ai-generated',
  totalLevels: 1,
  levels: [
    {
      worldNumber: -1,
      levelNumber: 1,
      id: 'AIGeneratedLevel',
      name: 'Smart Arena Sanctuary',
      arenaStyle: 'exploratory',
      entryArea: 'AIGeneratedLevel',
      description: 'Dynamic Gemini-synthesized or procedural Smart Arena entered via Selector House West Gate 2.',
      selectorGate: 'West_2',
    },
  ],
};

export function resolveActiveAIGeneratedArenaStyle(): ArenaStyle {
  const activeSector = SmartArenaRamDisk.getActiveArena()?.sectors?.[0];
  return activeSector?.movementMode === 'Path' ? 'path-based' : 'exploratory';
}

export function drawAIGeneratedLevel(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  _state: GameState,
  time: number
): void {
  const activeArena = SmartArenaRamDisk.getActiveArena();
  const activeSector = activeArena?.sectors?.[0];
  const resolvedDims = PlaceResolverGeneralEngine.getDimensions('AIGeneratedLevel');
  const worldWidth = activeSector?.widthFeet || resolvedDims.width || 1600;
  const worldHeight = activeSector?.lengthFeet || resolvedDims.height || 1200;

  const scaleX = width / Math.max(1, worldWidth);
  const scaleY = height / Math.max(1, worldHeight);

  const skyColor = activeSector?.visuals?.skyColor || '#0F1C3F';
  const horizonColor = activeSector?.visuals?.horizonColor || '#3A86FF';

  // Dynamic Smart Arena Sky & Floor Gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, skyColor);
  bgGrad.addColorStop(1, horizonColor);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural grid scaled to authentic arena dimensions
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1;
  const stepFeet = 80;
  for (let gx = 0; gx <= worldWidth; gx += stepFeet) {
    const px = gx * scaleX;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, height);
    ctx.stroke();
  }
  for (let gy = 0; gy <= worldHeight; gy += stepFeet) {
    const py = gy * scaleY;
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(width, py);
    ctx.stroke();
  }

  // Pulsing Sanctuary Core Emblem
  const pulse = Math.sin(time * 0.003) * 8;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, Math.max(16, (72 + pulse) * Math.min(scaleX, scaleY)), 0, Math.PI * 2);
  ctx.fill();

  // Arena Hotspots
  const hotspots = activeArena?.hotspots || [];
  for (const spot of hotspots) {
    ctx.fillStyle = spot.type === 'ribbon_pickup' ? '#FFD166' : '#06D6A0';
    ctx.beginPath();
    ctx.arc(spot.x * scaleX, spot.y * scaleY, Math.max(5, 10 * Math.min(scaleX, scaleY)), 0, Math.PI * 2);
    ctx.fill();
  }

  const titleLabel = activeSector
    ? `${activeSector.name} (${activeSector.movementMode})`
    : 'SMART ARENA SANCTUARY';
  const dimLabel = `${worldWidth}ft × ${worldHeight}ft • ${activeSector?.surfaceType || 'Dynamic Floor'}`;

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${Math.max(13, Math.floor(20 * Math.min(scaleX, 1.2)))}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(titleLabel, width / 2, height / 2 - 8);

  ctx.font = `${Math.max(11, Math.floor(14 * Math.min(scaleX, 1.1)))}px sans-serif`;
  ctx.fillText(dimLabel, width / 2, height / 2 + 18);
  ctx.fillText('South Portal returns to Selector House', width / 2, height / 2 + 38);

  // Dynamic South Portal centered along actual world width & height
  const portalW = Math.max(24, 60 * scaleX);
  const portalH = Math.max(8, 20 * scaleY);
  ctx.fillStyle = '#00E676';
  ctx.fillRect(width / 2 - portalW / 2, height - portalH, portalW, portalH);
}
