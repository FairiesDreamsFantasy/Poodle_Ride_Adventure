/**
 * src/System/Sound/SFX/Alphabetical/D/Door/Sliding_Door/Crafted/Red_Emerald_-and-Gold_Decorated_Sliding_Door/General/PolyglotBridge.ts
 * Domain-calibrated WebAssembly + 60 FPS Polyglot Runtime Bridge (sound).
 */
export const SYSTEM_SOUND_SFX_ALPHABETICAL_D_DOOR_SLIDING_DOOR_CRAFTED_RED_EMERALD_AND_GOLD_DECORATED_SLIDING_DOOR_GENERAL_WASM_BINARY = new Uint8Array([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00, 0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f, 0x03, 0x02, 0x01, 0x00, 0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00, 0x0a, 0x0d, 0x01, 0x0b, 0x00, 0x20, 0x00, 0x20, 0x01, 0x6c, 0x41, 0x80, 0x08, 0x6d, 0x0b]);

export class SystemSoundSfxAlphabeticalDDoorSlidingDoorCraftedRedEmeraldAndGoldDecoratedSlidingDoorGeneralPolyglotBridge {
  public static readonly TARGET_FPS = 60;
  public static readonly FRAME_BUDGET_MS = 1000 / 60;
  private static wasmOp: ((a: number, b: number) => number) | null = null;

  public static async warmWasm(): Promise<boolean> {
    if (this.wasmOp) return true;
    if (typeof WebAssembly === 'undefined') return false;
    try {
      const { instance } = await WebAssembly.instantiate(SYSTEM_SOUND_SFX_ALPHABETICAL_D_DOOR_SLIDING_DOOR_CRAFTED_RED_EMERALD_AND_GOLD_DECORATED_SLIDING_DOOR_GENERAL_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') { this.wasmOp = fn as (a: number, b: number) => number; return true; }
    } catch { return false; }
    return false;
  }

  public static normalize60FpsDelta(rawDeltaMs: number): number {
    return Math.min(Math.max(rawDeltaMs, 1.0), 50.0) / this.FRAME_BUDGET_MS;
  }
}
