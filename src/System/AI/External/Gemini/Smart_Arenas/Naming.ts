/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Smart_Arenas/Naming.ts
 *
 * Deterministic human-readable arena naming for Poodle Ride Adventure.
 */

export const PREDICTABLE_ARENA_PREFIX = 'PRA-Arena';

export function slugifyArenaSegment(input: string, maxLen: number = 36): string {
  const cleaned = String(input || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen)
    .replace(/-+$/g, '');
  return cleaned || 'sector';
}

export function formatArenaSequenceId(arenaId: number): string {
  const safeId = Number.isFinite(arenaId) ? Math.max(0, Math.floor(arenaId)) : 0;
  return String(safeId).padStart(4, '0');
}

export function buildPredictableArenaName(arenaId: number, arenaName?: string): string {
  const seq = formatArenaSequenceId(arenaId);
  if (!arenaName || !arenaName.trim()) {
    return `${PREDICTABLE_ARENA_PREFIX}-${seq}`;
  }
  const slug = slugifyArenaSegment(arenaName, 36);
  return `${PREDICTABLE_ARENA_PREFIX}-${seq}-${slug}`;
}

export function parseArenaIdFromPredictableName(name: string): number | null {
  const match = String(name || '').match(/PRA-Arena-(\d+)/i);
  if (!match) return null;
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}
