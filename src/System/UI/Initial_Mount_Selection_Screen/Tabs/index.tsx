/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import type { MountSelectionTab } from '@/src/System/AI/Category/UI/InitialMountSelectionAI';

export interface InitialMountSelectionTabsProps {
  activeTab: MountSelectionTab;
  craftedCount: number;
  classicCount: number;
  uncategorizedCount: number;
  customCount: number;
  onTabChange: (tab: MountSelectionTab) => void;
}

export const InitialMountSelectionTabs: React.FC<InitialMountSelectionTabsProps> = ({
  activeTab,
  craftedCount,
  classicCount,
  uncategorizedCount,
  customCount,
  onTabChange,
}) => {
  return (
    <div
      className="grid grid-cols-2 sm:flex sm:flex-wrap justify-center gap-2 sm:gap-3 mb-4 md:mb-6 border-b border-pink-900/50 pb-3 md:pb-4"
      aria-label="Mount Categories"
    >
      <button
        type="button"
        aria-pressed={activeTab === 'Crafted'}
        onClick={() => onTabChange('Crafted')}
        className={`min-h-[44px] px-3 sm:px-6 py-2.5 font-extrabold uppercase tracking-wider text-xs sm:text-sm rounded-lg border transition-all cursor-pointer ${
          activeTab === 'Crafted'
            ? 'bg-pink-500 text-black border-pink-300 shadow-[0_0_18px_rgba(236,72,153,0.45)]'
            : 'bg-zinc-950 text-pink-300 border-pink-900/60 hover:border-pink-500/70'
        }`}
      >
        Crafted Poodles ({craftedCount})
      </button>
      <button
        type="button"
        aria-pressed={activeTab === 'Classic'}
        onClick={() => onTabChange('Classic')}
        className={`min-h-[44px] px-3 sm:px-6 py-2.5 font-extrabold uppercase tracking-wider text-xs sm:text-sm rounded-lg border transition-all cursor-pointer ${
          activeTab === 'Classic'
            ? 'bg-pink-500 text-black border-pink-300 shadow-[0_0_18px_rgba(236,72,153,0.45)]'
            : 'bg-zinc-950 text-pink-300 border-pink-900/60 hover:border-pink-500/70'
        }`}
      >
        Classic Poodles ({classicCount})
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
      <button
        type="button"
        aria-pressed={activeTab === 'Custom'}
        onClick={() => onTabChange('Custom')}
        className={`min-h-[44px] px-3 sm:px-6 py-2.5 font-extrabold uppercase tracking-wider text-xs sm:text-sm rounded-lg border transition-all cursor-pointer ${
          activeTab === 'Custom'
            ? 'bg-pink-500 text-black border-pink-300 shadow-[0_0_18px_rgba(236,72,153,0.45)]'
            : 'bg-zinc-950 text-pink-300 border-pink-900/60 hover:border-pink-500/70'
        }`}
      >
        Other Animals &amp; Custom ({customCount})
      </button>
    </div>
  );
};
