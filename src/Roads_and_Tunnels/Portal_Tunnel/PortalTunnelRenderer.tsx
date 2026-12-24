/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { GameState } from '@/src/System/Engine/Core/Types';
import { PORTAL_TUNNEL_DIMENSIONS } from '@/src/Roads_and_Tunnels/Portal_Tunnel/Dimensions/PortalTunnelDimensions';
import {
  getCachedLocalLinearGradient,
  getCachedTilePattern,
} from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';

const TELEPORT_ZONE_STOPS: ReadonlyArray<readonly [number, string]> = [
  [0, 'rgba(147, 112, 219, 0)'],
  [0.5, 'rgba(147, 112, 219, 0.3)'],
  [1, 'rgba(147, 112, 219, 0.8)'],
];

const RAINBOW_STOPS: ReadonlyArray<readonly [number, string]> = [
  [0 / 6, 'red'],
  [1 / 6, 'orange'],
  [2 / 6, 'yellow'],
  [3 / 6, 'green'],
  [4 / 6, 'blue'],
  [5 / 6, 'indigo'],
  [6 / 6, 'violet'],
];

export function drawPortalTunnel(ctx: CanvasRenderingContext2D, width: number, height: number, state: GameState, time: number) {
  const scale = width / PORTAL_TUNNEL_DIMENSIONS.width;
  const tunnelWidth = PORTAL_TUNNEL_DIMENSIONS.width;
  const tunnelHeight = PORTAL_TUNNEL_DIMENSIONS.height;

  // 1. Floor: White Tiles (cached repeating tile pattern instead of 105 separate stroke() calls)
  const tilePx = Math.max(4, Math.round(2 * scale));
  const floorPattern = getCachedTilePattern(ctx, `pt_tiles|${tilePx}`, tilePx, tilePx, (tCtx, w, h) => {
    tCtx.fillStyle = '#ffffff';
    tCtx.fillRect(0, 0, w, h);
    tCtx.strokeStyle = '#e0e0e0';
    tCtx.lineWidth = 1;
    tCtx.beginPath();
    tCtx.moveTo(0, 0.5);
    tCtx.lineTo(w, 0.5);
    tCtx.moveTo(0.5, 0);
    tCtx.lineTo(0.5, h);
    tCtx.stroke();
  });

  if (floorPattern) {
    ctx.fillStyle = floorPattern;
    ctx.fillRect(0, 0, width, height);
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let y = 0; y < tunnelHeight; y += 2) {
      const py = y * scale;
      if (py > height) break;
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
    }
    for (let x = 0; x < tunnelWidth; x += 2) {
      const px = x * scale;
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
    }
    ctx.stroke();
  }

  // 2. Red Carpet (9ft wide) with cached subtle stripe pattern (1 fillRect instead of 100)
  const carpetX = ((tunnelWidth - PORTAL_TUNNEL_DIMENSIONS.carpetWidth) / 2) * scale;
  const carpetW = PORTAL_TUNNEL_DIMENSIONS.carpetWidth * scale;
  const stripePeriod = Math.max(4, Math.round(2 * scale));
  const carpetPattern = getCachedTilePattern(ctx, `pt_carpet|${stripePeriod}`, 8, stripePeriod, (tCtx, w, h) => {
    tCtx.fillStyle = '#b22222';
    tCtx.fillRect(0, 0, w, h);
    tCtx.fillStyle = 'rgba(0,0,0,0.05)';
    tCtx.fillRect(0, 0, w, Math.max(1, Math.round(h * 0.25)));
  });

  ctx.fillStyle = carpetPattern || '#b22222';
  ctx.fillRect(carpetX, 0, carpetW, height);

  // 3. Walls: Mirrors (Light blue glass overlay)
  ctx.fillStyle = 'rgba(173, 216, 230, 0.3)';
  ctx.fillRect(0, 0, 0.5 * scale, height);
  ctx.fillRect((tunnelWidth - 0.5) * scale, 0, 0.5 * scale, height);

  // 4. Ceiling LED Lighting (Zero-Blur Layered Gentle Glow — eliminates dynamic Gaussian shadowBlur stalls)
  const pulse = Math.sin(time / 1000) * 0.1 + 0.9;
  const leftLedX = 0.4 * scale;
  const rightLedX = (tunnelWidth - 0.6) * scale;
  const ledY = 1 * scale;
  const ledH = Math.max(0, height - 2 * scale);
  const coreW = 0.2 * scale;
  const haloW1 = coreW * 4.5;
  const haloW2 = coreW * 2.4;

  // Outer soft glow halo
  ctx.fillStyle = `rgba(255, 255, 255, ${(0.14 * pulse).toFixed(3)})`;
  ctx.fillRect(leftLedX - (haloW1 - coreW) * 0.5, ledY, haloW1, ledH);
  ctx.fillRect(rightLedX - (haloW1 - coreW) * 0.5, ledY, haloW1, ledH);

  // Mid soft glow halo
  ctx.fillStyle = `rgba(255, 255, 255, ${(0.32 * pulse).toFixed(3)})`;
  ctx.fillRect(leftLedX - (haloW2 - coreW) * 0.5, ledY, haloW2, ledH);
  ctx.fillRect(rightLedX - (haloW2 - coreW) * 0.5, ledY, haloW2, ledH);

  // Crisp LED strip cores
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(leftLedX, ledY, coreW, ledH);
  ctx.fillRect(rightLedX, ledY, coreW, ledH);

  // 5. Teleportation Zone (Last 50ft)
  const zoneStartY = tunnelHeight - PORTAL_TUNNEL_DIMENSIONS.teleportZoneDepth;
  if (state.gridY >= zoneStartY - 20) {
    const gradient = getCachedLocalLinearGradient(
      ctx,
      `pt_tp|${width}x${height}`,
      0,
      zoneStartY * scale,
      0,
      tunnelHeight * scale,
      TELEPORT_ZONE_STOPS
    );
    ctx.fillStyle = gradient;
    ctx.fillRect(0, zoneStartY * scale, width, PORTAL_TUNNEL_DIMENSIONS.teleportZoneDepth * scale);

    // 30 degree ramp effect (batched single path)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let r = zoneStartY; r < tunnelHeight; r += 5) {
      const ry = r * scale;
      ctx.moveTo(0, ry);
      ctx.lineTo(width, ry);
    }
    ctx.stroke();
  }

  // Rainbow portal entry effect if at the beginning
  if (state.gridY < 20) {
    const rainbowGradient = getCachedLocalLinearGradient(
      ctx,
      `pt_rainbow|${width}x${height}`,
      0,
      0,
      0,
      10 * scale,
      RAINBOW_STOPS
    );
    ctx.fillStyle = rainbowGradient;
    ctx.globalAlpha = 1 - (state.gridY / 20);
    ctx.fillRect(0, 0, width, 10 * scale);
    ctx.globalAlpha = 1.0;
  }
}
