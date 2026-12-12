/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class PaginationAI {
  public static calculateVisiblePages(
    currentPage: number,
    totalPages: number,
    maxButtons: number = 6
  ): number[] {
    if (totalPages <= maxButtons) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const half = Math.floor(maxButtons / 2);
    let start = Math.max(1, currentPage - half);
    let end = start + maxButtons - 1;
    if (end > totalPages) {
      end = totalPages;
      start = Math.max(1, end - maxButtons + 1);
    }
    const pages: number[] = [];
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }
}
