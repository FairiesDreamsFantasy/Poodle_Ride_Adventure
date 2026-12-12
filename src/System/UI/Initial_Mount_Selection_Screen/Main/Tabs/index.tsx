/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export type MountSelectionTab = 'CRAFTED' | 'CLASSIC';

interface MountSelectionTabsProps {
  activeTab: MountSelectionTab;
  onTabChange: (tab: MountSelectionTab) => void;
  craftedCount: number;
  classicCount: number;
}

export const MountSelectionTabs: React.FC<MountSelectionTabsProps> = ({
  activeTab,
  onTabChange,
  craftedCount,
  classicCount
}) => {
  return (
    <div
      id="Mount_Tab_Bar"
      className="bg-black flex flex-wrap border-pink-600 w-full mb-6 rounded-lg overflow-hidden"
      style={{ borderWidth: '2px' }}
      role="tablist"
    >
      <button
        role="tab"
        aria-selected={activeTab === 'CRAFTED'}
        onClick={() => onTabChange('CRAFTED')}
        className={`px-6 py-3 font-bold text-sm tracking-wide transition-colors flex items-center gap-2 cursor-pointer border-r border-pink-900 ${
          activeTab === 'CRAFTED'
            ? 'bg-pink-600 text-white shadow-[0_0_15px_rgba(236,72,153,0.4)]'
            : 'bg-black text-stone-400 hover:text-pink-300 hover:bg-neutral-900'
        }`}
      >
        <span>Crafted By Fairies Dreams & Fantasy</span>
        <span className="text-[11px] px-2 py-0.5 rounded-full bg-black/40 font-mono">
          {craftedCount}
        </span>
      </button>

      <button
        role="tab"
        aria-selected={activeTab === 'CLASSIC'}
        onClick={() => onTabChange('CLASSIC')}
        className={`px-6 py-3 font-bold text-sm tracking-wide transition-colors flex items-center gap-2 cursor-pointer ${
          activeTab === 'CLASSIC'
            ? 'bg-pink-600 text-white shadow-[0_0_15px_rgba(236,72,153,0.4)]'
            : 'bg-black text-stone-400 hover:text-pink-300 hover:bg-neutral-900'
        }`}
      >
        <span>Classic White Poodle</span>
        <span className="text-[11px] px-2 py-0.5 rounded-full bg-black/40 font-mono">
          {classicCount}
        </span>
      </button>
    </div>
  );
};

export default MountSelectionTabs;
