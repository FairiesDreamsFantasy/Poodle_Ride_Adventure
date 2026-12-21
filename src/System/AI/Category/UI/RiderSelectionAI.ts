/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { RiderCharacter } from '@/src/types';

export type RiderSelectionTab = 'Babylon-Free' | 'Uncategorized';

export const RIDER_SELECTION_QUILT_CONFIG = {
  columns: 8,
  rows: 6,
  pageSize: 48,
  speechEnabled: false,
} as const;

export function filterRidersByTab(
  riders: RiderCharacter[],
  tab: RiderSelectionTab
): RiderCharacter[] {
  if (tab === 'Babylon-Free') {
    return riders.filter((r) => r.isBabylonFree === true || r.category === 'Babylon-Free');
  }
  return riders.filter((r) => r.isBabylonFree !== true && r.category !== 'Babylon-Free');
}

export function paginateSelectionItems<T>(
  items: T[],
  currentPage: number,
  pageSize: number
): {
  pageItems: T[];
  totalPages: number;
  safePage: number;
  visiblePages: number[];
} {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = (safePage - 1) * pageSize;
  const pageItems = items.slice(start, start + pageSize);

  const maxNumericButtons = 6;
  let visiblePages: number[] = [];
  if (totalPages <= maxNumericButtons) {
    visiblePages = Array.from({ length: totalPages }, (_, i) => i + 1);
  } else {
    const half = Math.floor(maxNumericButtons / 2);
    let pStart = Math.max(1, safePage - half);
    let pEnd = pStart + maxNumericButtons - 1;
    if (pEnd > totalPages) {
      pEnd = totalPages;
      pStart = Math.max(1, pEnd - maxNumericButtons + 1);
    }
    for (let p = pStart; p <= pEnd; p++) visiblePages.push(p);
  }

  return { pageItems, totalPages, safePage, visiblePages };
}
