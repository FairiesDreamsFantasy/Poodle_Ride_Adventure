/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Paradigms/MemoryGuardEngine.ts
 *
 * Strict RAM disk memory budgeting and truncation guard protecting browser
 * and system RAM resources while ensuring smooth arena pre-generation.
 */

import { MemoryBudgetMetrics } from './Types';
import { SmartArenaRamDisk, VolatileArenaRamDisk } from '../Smart_Arenas/RamDisk';
import { PolyglotWasmKernel, RustSafeMath } from '../Computer_Science';

export interface PolyglotMemoryAudit extends MemoryBudgetMetrics {
  utilizationPercent: number;
  headroomBytes: number;
  wasmAvailable: boolean;
  bumpAllocatorBytes: number;
}

export class MemoryGuardEngine {
  private static readonly textEncoder = new TextEncoder();

  public static checkBudget(): MemoryBudgetMetrics {
    const diag = SmartArenaRamDisk.getDiagnostics();
    const isMemorySafe = diag.usedBytes <= diag.maxBytes && diag.slotsUsed <= diag.maxSlots;

    return {
      maxSlots: diag.maxSlots,
      maxBytes: diag.maxBytes,
      usedBytes: diag.usedBytes,
      slotCount: diag.slotsUsed,
      isMemorySafe,
    };
  }

  public static estimateUtf8Bytes(serializedPayload: string): number {
    return this.textEncoder.encode(serializedPayload || '').byteLength;
  }

  public static canFitWithoutTruncation(byteLength: number): boolean {
    const checked = RustSafeMath.checkedFinite(byteLength, 0, VolatileArenaRamDisk.MAX_BYTES, 'arenaBytes');
    return checked.ok && checked.value <= VolatileArenaRamDisk.MAX_BYTES;
  }

  public static enforceSafety(): void {
    const budget = this.checkBudget();
    if (!budget.isMemorySafe) {
      SmartArenaRamDisk.purgeAll();
    }
  }

  public static runPolyglotMemoryAudit(): PolyglotMemoryAudit {
    const budget = this.checkBudget();
    const polyglot = PolyglotWasmKernel.runSelfDiagnostic();
    const utilizationPercent =
      budget.maxBytes > 0 ? Number(((budget.usedBytes / budget.maxBytes) * 100).toFixed(2)) : 0;

    return {
      ...budget,
      utilizationPercent,
      headroomBytes: Math.max(0, budget.maxBytes - budget.usedBytes),
      wasmAvailable: polyglot.wasmSupported,
      bumpAllocatorBytes: polyglot.bumpAllocatorCapacityBytes,
    };
  }
}
