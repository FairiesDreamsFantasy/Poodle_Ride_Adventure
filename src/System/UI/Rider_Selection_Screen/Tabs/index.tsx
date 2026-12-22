/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import type { RiderSelectionTab } from '@/src/System/AI/Category/UI/RiderSelectionAI';

export interface RiderSelectionTabsProps {
  activeTab: RiderSelectionTab;
  babylonFreeCount: number;
  uncategorizedCount: number;
  onTabChange: (tab: RiderSelectionTab) => void;
}

export const RiderSelectionTabs: React.FC<RiderSelectionTabsProps> = ({
  activeTab,
  babylonFreeCount,
  uncategorizedCount,
  onTabChange,
}) => {
  return (
    <div
      className="grid grid-cols-2 sm:flex sm:flex-wrap justify-center gap-2 sm:gap-3 mb-4 md:mb-6 border-b border-pink-900/50 pb-3 md:pb-4"
      aria-label="Rider Categories"
    >
      <button
        type="button"
        aria-pressed={activeTab === 'Babylon-Free'}
        onClick={() => onTabChange('Babylon-Free')}
        className={`min-h-[44px] px-3 sm:px-6 py-2.5 font-extrabold uppercase tracking-wider text-xs sm:text-sm rounded-lg border transition-all cursor-pointer ${
          activeTab === 'Babylon-Free'
            ? 'bg-pink-500 text-black border-pink-300 shadow-[0_0_18px_rgba(236,72,153,0.45)]'
            : 'bg-zinc-950 text-pink-300 border-pink-900/60 hover:border-pink-500/70'
        }`}
      >
        Babylon-Free ({babylonFreeCount})
      </button>
      <button
        type="button"
        aria-pressed={activeTab === 'Uncategorized'}
        onClick={() => onTabChange('Uncategorized')}
        className={`min-h-[44px] px-3 sm:px-6 py-2.5 font-extrabold uppercase tracking-wider text-xs sm:text-sm rounded-lg border transition-all cursor-pointer ${
          activeTab === 'Uncategorized'
            ? 'bg-pink-500 text-black border-pink-300 shadow-[0_0_18px_rgba(236,72,153,0.45)]'
            : 'bg-zinc-950 text-pink-300 border-pink-900/60 hover:border-pink-500/70'
        }`}
      >
        Uncategorized ({uncategorizedCount})
      </button>
    </div>
  );
};
