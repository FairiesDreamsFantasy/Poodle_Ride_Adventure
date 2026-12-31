/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React, { useState } from 'react';
import { Camera, Image, Download, Save, LayoutPanelTop } from 'lucide-react';
import { GameState } from '../../../../../../AI/In-Game/Logic/GameLogic';
import { DIRECTIONS } from '../../../../../../Engine/Core/Constants';
import { getMeasurementDescription, getSpeedDescription } from '../../../../../../Engine/Science/Physics/Measurements';
import { CourseGraphEngine } from '../../../../../../Engine/Computer_Science/Course_Graph';

interface CaptureScreenshotUtilityProps {
  gameState?: GameState;
}

function downloadDataUrl(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Composites the live HUD telemetry strip strictly ABOVE the game canvas frame
 * (preserving v0.9.9.7 HUD-above-canvas architectural law) for optional HUD screenshots.
 */
function renderCanvasWithHudAbove(canvas: HTMLCanvasElement, gameState?: GameState): HTMLCanvasElement {
  const hudBarHeight = 56;
  const composite = document.createElement('canvas');
  composite.width = canvas.width;
  composite.height = canvas.height + hudBarHeight;

  const ctx = composite.getContext('2d');
  if (!ctx) return canvas;

  // Draw clean HUD strip ABOVE canvas
  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, composite.width, hudBarHeight);
  ctx.fillStyle = '#27272a';
  ctx.fillRect(0, hudBarHeight - 2, composite.width, 2);

  const area = gameState?.area ?? 'Play Area';
  const heading = gameState
    ? DIRECTIONS[Math.round(gameState.rotation / 45) % 8] || 'North'
    : 'North';
  const speedText = gameState
    ? getSpeedDescription(gameState.speed, gameState.measurementSystem)
    : '0 mph';

  let posText = '';
  if (gameState) {
    const m = (v: number) => getMeasurementDescription(v, gameState.measurementSystem, 'distance');
    posText = CourseGraphEngine.hasDistanceSpine(gameState.area)
      ? `Track: ${m(Math.round(gameState.pathDistanceFeet ?? 0))} / ${m(CourseGraphEngine.getTrackLengthFeet(gameState.area) ?? 0)}`
      : `Pos: ${m(Math.round(gameState.gridX))}, ${m(Math.round(gameState.gridY))}`;
  }

  ctx.font = 'bold 13px monospace';
  ctx.fillStyle = '#a1a1aa';
  ctx.fillText('LOCATION', 16, 18);
  ctx.fillText(CourseGraphEngine.hasDistanceSpine(area) ? 'TRACK' : 'POSITION', Math.floor(composite.width * 0.28), 18);
  ctx.fillText('SPEED', Math.floor(composite.width * 0.58), 18);
  ctx.fillText('FACING', Math.floor(composite.width * 0.80), 18);

  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(area, 16, 40);
  if (posText) {
    ctx.fillText(posText, Math.floor(composite.width * 0.28), 40);
  }
  ctx.fillText(speedText, Math.floor(composite.width * 0.58), 40);
  ctx.fillText(heading, Math.floor(composite.width * 0.80), 40);

  // Draw the clean game canvas strictly BELOW the HUD strip
  ctx.drawImage(canvas, 0, hudBarHeight);
  return composite;
}

export const CaptureScreenshotUtility: React.FC<CaptureScreenshotUtilityProps> = ({ gameState }) => {
  const [isOpen, setIsOpen] = useState(false);

  const triggerCapture = async (
    formatId: 'save-as' | 'png' | 'jpg' | 'png-with-hud'
  ) => {
    const canvas = (document.getElementById('game-canvas') as HTMLCanvasElement | null) || document.querySelector('canvas');
    if (!canvas) {
      console.warn('Game canvas not found. Make sure you are in an active gameplay area!');
      return;
    }

    try {
      const includeHud = formatId === 'png-with-hud';
      const targetCanvas = includeHud ? renderCanvasWithHudAbove(canvas, gameState) : canvas;
      const mimeType = formatId === 'jpg' ? 'image/jpeg' : 'image/png';
      const extension = formatId === 'jpg' ? 'jpg' : 'png';
      const suffix = includeHud ? '_with_hud' : '';
      const filename = `poodle_screenshot${suffix}_${Date.now()}.${extension}`;

      if (formatId === 'save-as' && typeof (window as unknown as { showSaveFilePicker?: unknown }).showSaveFilePicker === 'function') {
        const blob = await new Promise<Blob | null>((resolve) =>
          targetCanvas.toBlob(resolve, mimeType)
        );
        if (blob) {
          const handle = await (
            window as unknown as {
              showSaveFilePicker: (opts: unknown) => Promise<{
                createWritable: () => Promise<{ write: (b: Blob) => Promise<void>; close: () => Promise<void> }>;
              }>;
            }
          ).showSaveFilePicker({
            suggestedName: filename,
            types: [{ description: 'PNG Image', accept: { 'image/png': ['.png'] } }],
          });
          const writable = await handle.createWritable();
          await writable.write(blob);
          await writable.close();
          setIsOpen(false);
          return;
        }
      }

      const dataUrl = targetCanvas.toDataURL(mimeType, formatId === 'jpg' ? 0.92 : undefined);
      downloadDataUrl(dataUrl, filename);
    } catch (error) {
      console.error('Failed to capture screenshot:', error);
    }
    setIsOpen(false);
  };

  return (
    <div id="screenshot-tool-container" className="px-2 py-1 flex flex-col gap-1">
      <button
        id="screenshot-rainbow-btn"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left px-3 py-2 rounded text-xs font-mono font-bold uppercase tracking-wider text-white transition-all bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-blue-500 to-purple-500 hover:opacity-90 active:scale-98 flex justify-between items-center shadow-[0_0_12px_rgba(234,179,8,0.2)]"
      >
        <div id="rainbow-btn-label-group" className="flex items-center gap-1.5">
          <Camera size={13} id="rainbow-camera-icon" />
          <span>Capture Screenshot</span>
        </div>
        <span id="rainbow-btn-arrow" className="text-[10px] opacity-80">{isOpen ? '▼' : '▶'}</span>
      </button>

      {isOpen && (
        <div id="screenshot-submenu-panel" className="mt-1 pl-2 border-l border-zinc-800 flex flex-col gap-1 bg-zinc-950/60 p-1.5 rounded">
          <button
            id="screenshot-opt-save-as"
            onClick={() => void triggerCapture('save-as')}
            className="w-full text-left px-2 py-1 text-xs font-mono hover:text-white text-zinc-400 flex items-center gap-1.5 hover:bg-zinc-900 rounded"
          >
            <Save size={11} className="text-pink-500" />
            <span>Save Image As... (No HUD)</span>
          </button>
          
          <button
            id="screenshot-opt-png"
            onClick={() => void triggerCapture('png')}
            className="w-full text-left px-2 py-1 text-xs font-mono hover:text-white text-zinc-400 flex items-center gap-1.5 hover:bg-zinc-900 rounded"
          >
            <Download size={11} className="text-emerald-500" />
            <span>Save as PNG (No HUD)</span>
          </button>

          <button
            id="screenshot-opt-jpg"
            onClick={() => void triggerCapture('jpg')}
            className="w-full text-left px-2 py-1 text-xs font-mono hover:text-white text-zinc-400 flex items-center gap-1.5 hover:bg-zinc-900 rounded"
          >
            <Image size={11} className="text-amber-500" />
            <span>Save as JPG (No HUD)</span>
          </button>

          <button
            id="screenshot-opt-with-hud"
            onClick={() => void triggerCapture('png-with-hud')}
            className="w-full text-left px-2 py-1 text-xs font-mono hover:text-white text-cyan-300 flex items-center gap-1.5 hover:bg-zinc-900 rounded border-t border-zinc-800/70 pt-1.5 mt-0.5"
          >
            <LayoutPanelTop size={11} className="text-cyan-400" />
            <span>Take Screenshot With HUD Info</span>
          </button>
        </div>
      )}
    </div>
  );
};
