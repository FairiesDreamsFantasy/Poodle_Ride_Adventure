/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PaginationAI } from '@/src/System/AI/In-Game/Category/UI/Initial_Mount_Selection_Screen/PaginationAI';

interface MountPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  maxNumericButtons?: number;
}

export const MountPagination: React.FC<MountPaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  maxNumericButtons = 6
}) => {
  if (totalPages <= 1) return null;

  const visiblePages = PaginationAI.calculateVisiblePages(currentPage, totalPages, maxNumericButtons);

  return (
    <div className="w-full flex items-center justify-between gap-3 mt-4 pt-3 border-t border-pink-950 text-xs">
      <button
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        aria-label="Previous Page"
        className="px-4 py-2 font-semibold uppercase tracking-wider rounded border border-pink-900 bg-neutral-950 hover:bg-neutral-900 text-stone-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        ‹ Previous
      </button>

      <div className="flex items-center gap-1.5" role="navigation" aria-label="Pagination">
        {visiblePages.map(pageNum => {
          const isActive = pageNum === currentPage;
          return (
            <button
              key={pageNum}
              onClick={() => onPageChange(pageNum)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-w-[38px] h-[38px] px-3 rounded text-xs font-mono font-bold transition-all border ${
                isActive
                  ? 'bg-pink-600/30 border-pink-500 text-pink-200 shadow-[0_0_10px_rgba(236,72,153,0.35)]'
                  : 'bg-neutral-950 border-stone-850 hover:border-pink-800 text-stone-400 hover:text-stone-200'
              }`}
            >
              {pageNum}
            </button>
          );
        })}
      </div>

      <button
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        aria-label="Next Page"
        className="px-4 py-2 font-semibold uppercase tracking-wider rounded border border-pink-900 bg-neutral-950 hover:bg-neutral-900 text-stone-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        Next ›
      </button>
    </div>
  );
};

export default MountPagination;
