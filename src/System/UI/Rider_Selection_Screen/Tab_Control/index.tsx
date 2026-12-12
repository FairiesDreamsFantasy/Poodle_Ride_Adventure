/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export type RiderSelectionTab = 'Babylon-Free' | 'Not_Yet_Categorized';

interface RiderTabControlProps {
  activeTab: RiderSelectionTab;
  onTabChange: (tab: RiderSelectionTab) => void;
  babylonFreeCount: number;
  uncategorizedCount: number;
}

export const RiderTabControl: React.FC<RiderTabControlProps> = ({
  activeTab,
  onTabChange,
  babylonFreeCount,
  uncategorizedCount
}) => {
  return (
    <div className="flex justify-center gap-3 mb-6 border-b border-pink-900/60 pb-3" role="tablist">
      <button
        role="tab"
        aria-selected={activeTab === 'Babylon-Free'}
        onClick={() => onTabChange('Babylon-Free')}
        className={`px-6 py-2.5 uppercase font-black tracking-widest text-sm rounded-md transition-all cursor-pointer flex items-center gap-2 ${
          activeTab === 'Babylon-Free'
            ? 'bg-pink-600 text-white shadow-[0_0_15px_rgba(236,72,153,0.45)]'
            : 'text-stone-400 hover:text-pink-300 bg-neutral-950 border border-stone-800'
        }`}
      >
        <span>Babylon-Free</span>
        <span className="text-[11px] px-2 py-0.5 rounded-full bg-black/40 font-mono">
          {babylonFreeCount}
        </span>
      </button>

      <button
        role="tab"
        aria-selected={activeTab === 'Not_Yet_Categorized'}
        onClick={() => onTabChange('Not_Yet_Categorized')}
        className={`px-6 py-2.5 uppercase font-black tracking-widest text-sm rounded-md transition-all cursor-pointer flex items-center gap-2 ${
          activeTab === 'Not_Yet_Categorized'
            ? 'bg-pink-600 text-white shadow-[0_0_15px_rgba(236,72,153,0.45)]'
            : 'text-stone-400 hover:text-pink-300 bg-neutral-950 border border-stone-800'
        }`}
      >
        <span>Not Yet Categorized</span>
        <span className="text-[11px] px-2 py-0.5 rounded-full bg-black/40 font-mono">
          {uncategorizedCount}
        </span>
      </button>
    </div>
  );
};

export default RiderTabControl;
