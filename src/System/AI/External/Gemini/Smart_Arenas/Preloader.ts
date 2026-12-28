/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Smart_Arenas/Preloader.ts
 *
 * Ahead-of-Time Smart Arena Pre-Generation Coordinator.
 * Triggers non-blocking Gemini synthesis as soon as a player saves their AI key
 * or approaches Selector House (via Adventure Garden), so multi-sector AI worlds
 * are pre-built and cached in SmartArenaRamDisk prior to entering West Gate 2.
 */

import { hasPlayerGeminiKey } from '../General';
import { SmartArenaConfig } from './Types';
import { SmartArenaRamDisk } from './RamDisk';
import { SmartArenaAIgenerator } from './Generator';
import { PolyglotWasmKernel } from '../Computer_Science';
import { SmartArenasNativeKernel } from './SmartArenasPolyglotBridge';
import { BuildingBlocksNativeKernel } from '../Components/Building_Blocks/BuildingBlocksPolyglotBridge';

export type PreloaderStatus = 'idle' | 'building' | 'ready' | 'fallback';

class SmartArenaPreloaderEngine {
  private status: PreloaderStatus = 'idle';
  private inFlight: Promise<SmartArenaConfig | null> | null = null;
  private inFlightArenaId: number | null = null;
  private lastError: string | null = null;

  public getStatus(): { status: PreloaderStatus; lastError: string | null; hasLiveArena: boolean } {
    const active = SmartArenaRamDisk.getActiveArena();
    return {
      status: active?.isAIGenerated ? 'ready' : this.status,
      lastError: this.lastError,
      hasLiveArena: Boolean(active?.isAIGenerated),
    };
  }

  public async triggerAheadOfTimePreGeneration(
    arenaId: number = 1,
    reason: string = 'selector_house_approach'
  ): Promise<SmartArenaConfig | null> {
    if (!hasPlayerGeminiKey()) {
      return null;
    }

    const existing = SmartArenaRamDisk.get(arenaId);
    if (existing?.isAIGenerated) {
      this.status = 'ready';
      return existing;
    }

    if (this.inFlight && this.inFlightArenaId === arenaId) {
      return this.inFlight;
    }

    this.status = 'building';
    this.lastError = null;
    this.inFlightArenaId = arenaId;

    this.inFlight = (async () => {
      try {
        await Promise.allSettled([
          PolyglotWasmKernel.warmWasmMicroKernel(),
          SmartArenasNativeKernel.warmWasm(),
          BuildingBlocksNativeKernel.warmWasm(),
        ]);
        const existingForId = SmartArenaRamDisk.get(arenaId);
        if (existingForId?.isAIGenerated) {
          this.status = 'ready';
          return existingForId;
        }
        const levelDirective =
          arenaId === 1
            ? 'The Great Garden — exploratory botanical garden with winding paths, series of plants, a connecting bridge path over a flowing constructed river below, and a connected garden sector of large softly glowing flowers'
            : arenaId === 2
            ? 'Rasta-Cave — path-based cave with meaningful carvings, tunnel-like acoustic feel, and lights with a gentle glow'
            : `Real-world-inspired fantasy arena for AI-Generated Level ${arenaId} (${reason}) supporting Path, Exploratory, or Dual-Hybrid configurations with gentle glow, strictly excluding Iran, Russia, North Korea, and Saudi Arabia`;
        const built = await SmartArenaAIgenerator.generateArena(arenaId, {
          customThemePrompt: levelDirective,
        });
        this.status = 'ready';
        return built;
      } catch (err: any) {
        this.status = 'fallback';
        this.lastError = err?.message || 'Background AI pre-generation deferred to offline procedural arena.';
        return null;
      } finally {
        this.inFlight = null;
        this.inFlightArenaId = null;
      }
    })();

    return this.inFlight;
  }
}

export const SmartArenaPreloader = new SmartArenaPreloaderEngine();
