/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Building_Blocks/Doors/Sliding_Doors/Crafted/Red_Emerald-and-Gold_Decorated_Sliding_Door/Description/Dimensions/PolyglotBridge.ts
 * Domain-calibrated WebAssembly + 60 FPS Polyglot Runtime Bridge (building).
 */
export const SYSTEM_BUILDING_BLOCKS_DOORS_SLIDING_DOORS_CRAFTED_RED_EMERALD_AND_GOLD_DECORATED_SLIDING_DOOR_DESCRIPTION_DIMENSIONS_WASM_BINARY = new Uint8Array([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00, 0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f, 0x03, 0x02, 0x01, 0x00, 0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00, 0x0a, 0x09, 0x01, 0x07, 0x00, 0x20, 0x00, 0x20, 0x01, 0x6c, 0x0b]);

export class SystemBuildingBlocksDoorsSlidingDoorsCraftedRedEmeraldAndGoldDecoratedSlidingDoorDescriptionDimensionsPolyglotBridge {
  public static readonly TARGET_FPS = 60;
  public static readonly FRAME_BUDGET_MS = 1000 / 60;
  private static wasmOp: ((a: number, b: number) => number) | null = null;

  public static async warmWasm(): Promise<boolean> {
    if (this.wasmOp) return true;
    if (typeof WebAssembly === 'undefined') return false;
    try {
      const { instance } = await WebAssembly.instantiate(SYSTEM_BUILDING_BLOCKS_DOORS_SLIDING_DOORS_CRAFTED_RED_EMERALD_AND_GOLD_DECORATED_SLIDING_DOOR_DESCRIPTION_DIMENSIONS_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') { this.wasmOp = fn as (a: number, b: number) => number; return true; }
    } catch { return false; }
    return false;
  }

  public static normalize60FpsDelta(rawDeltaMs: number): number {
    return Math.min(Math.max(rawDeltaMs, 1.0), 50.0) / this.FRAME_BUDGET_MS;
  }
}
