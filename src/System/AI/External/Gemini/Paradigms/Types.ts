/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Paradigms/Types.ts
 *
 * Types for multi-paradigm procedural science, memory budgeting, and meaningful namer engines.
 */

export type ProceduralRenderStyle = 'Simulated3D' | '2D' | '3D' | 'Polygons' | 'Pixelation' | 'Hybrid';

export interface MeaningfulArenaTitle {
  epithet: string;
  sanctuary: string;
  poeticSubtitle: string;
  fullName: string;
}

export interface MemoryBudgetMetrics {
  maxSlots: number;
  maxBytes: number;
  usedBytes: number;
  slotCount: number;
  isMemorySafe: boolean;
}
