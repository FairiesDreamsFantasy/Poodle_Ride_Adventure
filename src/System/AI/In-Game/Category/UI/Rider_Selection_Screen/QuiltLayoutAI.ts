/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface QuiltSlot<T> {
  index: number;
  row: number;
  col: number;
  isEvenCheck: boolean;
  item: T | null;
}

export class QuiltLayoutAI {
  public static generateQuiltGrid<T>(items: T[], totalSlots: number = 48, cols: number = 8): QuiltSlot<T>[] {
    return Array.from({ length: totalSlots }, (_, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const isEvenCheck = (row + col) % 2 === 0;
      const item = items[index] || null;
      return { index, row, col, isEvenCheck, item };
    });
  }
}
