/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PoodleOption } from '@/src/System/AI/In-Game/Category/UI/Initial_Mount_Selection_Screen/Poodle/Crafted';

interface ClassicPoodleGridProps {
  poodles: PoodleOption[];
  selectedPoodleId: string;
  onSelect: (poodle: PoodleOption) => void;
}

export const ClassicPoodleGrid: React.FC<ClassicPoodleGridProps> = ({
  poodles,
  selectedPoodleId,
  onSelect
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 w-full" id="Classic_Poodles_Grid">
      {poodles.map(p => {
        const isActive = selectedPoodleId === p.id;
        return (
          <button
            key={p.id}
            onClick={() => onSelect(p)}
            aria-pressed={isActive}
            className={`cursor-pointer border-2 p-4 rounded-xl text-left transition-all duration-150 flex flex-col justify-between min-h-[140px] relative overflow-hidden group ${
              isActive
                ? 'bg-pink-600/20 border-pink-400 text-pink-200 shadow-[0_0_20px_rgba(236,72,153,0.4)] scale-[1.02]'
                : 'bg-neutral-950/90 border-pink-900/40 text-stone-300 hover:border-pink-500/60 hover:text-pink-200'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-base text-stone-100 group-hover:text-pink-300">
                  {p.name}
                </span>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-pink-950 text-pink-400 border border-pink-800/40">
                  {p.category}
                </span>
              </div>
              <div className="text-xs font-mono text-pink-400 mt-1">
                Shoulder: {p.shoulderHeight}
              </div>
              <div className="text-xs text-stone-400 mt-0.5">
                {p.width} W × {p.length} L
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-pink-950/40 flex items-center justify-between text-[11px] text-stone-400">
              <span className="truncate italic">Cold & Wet Nose (Vintage)</span>
              <span className="font-mono text-pink-400">Classic Bark</span>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default ClassicPoodleGrid;
