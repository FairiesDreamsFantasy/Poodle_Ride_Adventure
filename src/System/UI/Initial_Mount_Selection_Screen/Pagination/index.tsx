/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';

export interface InitialMountSelectionPaginationProps {
  currentPage: number;
  totalPages: number;
  visiblePages: number[];
  onPageChange: (page: number) => void;
}

export const InitialMountSelectionPagination: React.FC<InitialMountSelectionPaginationProps> = ({
  currentPage,
  totalPages,
  visiblePages,
  onPageChange,
}) => {
  return (
    <nav
      aria-label="Initial Mount Selection Pages"
      className="flex flex-wrap items-center justify-center gap-2 my-4"
    >
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(1)}
        className="px-3 py-1.5 text-xs font-bold uppercase rounded border border-pink-900/60 bg-zinc-950 text-pink-300 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
      >
        First
      </button>
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        className="px-3 py-1.5 text-xs font-bold uppercase rounded border border-pink-900/60 bg-zinc-950 text-pink-300 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
      >
        Prev
      </button>
      {visiblePages.map((page) => (
        <button
          key={page}
          type="button"
          aria-pressed={page === currentPage}
          onClick={() => onPageChange(page)}
          className={`px-3 py-1.5 text-xs font-bold rounded border cursor-pointer ${
            page === currentPage
              ? 'bg-pink-500 text-black border-pink-300'
              : 'bg-zinc-950 text-pink-300 border-pink-900/60 hover:border-pink-500'
          }`}
        >
          {page}
        </button>
      ))}
      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        className="px-3 py-1.5 text-xs font-bold uppercase rounded border border-pink-900/60 bg-zinc-950 text-pink-300 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
      >
        Next
      </button>
      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(totalPages)}
        className="px-3 py-1.5 text-xs font-bold uppercase rounded border border-pink-900/60 bg-zinc-950 text-pink-300 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
      >
        Last
      </button>
    </nav>
  );
};
