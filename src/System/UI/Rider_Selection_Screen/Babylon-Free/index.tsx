/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { RiderCharacter } from '@/src/types';
import { QuiltLayoutAI } from '@/src/System/AI/In-Game/Category/UI/Rider_Selection_Screen/QuiltLayoutAI';

interface BabylonFreeRidersGridProps {
  riders: RiderCharacter[];
  selectedRiderId: string;
  onSelect: (rider: RiderCharacter) => void;
}

export const BabylonFreeRidersGrid: React.FC<BabylonFreeRidersGridProps> = ({
  riders,
  selectedRiderId,
  onSelect
}) => {
  const gridCells = QuiltLayoutAI.generateQuiltGrid(riders, 48, 8);

  return (
    <div className="w-full flex justify-center my-4" id="Rider_Selection_Quilt_Container">
      <div
        className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3 max-w-6xl w-full p-4 rounded-xl border border-pink-900/60 bg-black/85 shadow-[0_0_30px_rgba(219,39,119,0.15)]"
        id="Rider_Selection_8x6_Grid"
      >
        {gridCells.map(({ index, isEvenCheck, item: rider }) => {
          if (rider) {
            const riderId = rider.id || rider.name.toLowerCase();
            const isActive = selectedRiderId === riderId;
            return (
              <button
                key={riderId}
                onClick={() => onSelect(rider)}
                aria-pressed={isActive}
                className={`cursor-pointer border p-3 rounded-lg text-left transition-all duration-150 flex flex-col justify-between min-h-[105px] relative overflow-hidden group ${
                  isActive
                    ? 'bg-pink-600/25 border-pink-400 text-pink-200 shadow-[0_0_20px_rgba(236,72,153,0.45)] scale-[1.03] z-10'
                    : isEvenCheck
                    ? 'bg-neutral-950/95 border-pink-900/40 text-stone-300 hover:border-pink-500/70 hover:text-pink-200'
                    : 'bg-stone-950/90 border-pink-950/50 text-stone-300 hover:border-pink-500/70 hover:text-pink-200'
                }`}
              >
                <div className="flex items-center justify-between mb-1 w-full">
                  <span className="font-bold text-sm truncate">{rider.name}</span>
                </div>
                <div className="text-[11px] font-mono text-pink-400 truncate">
                  {rider.height}
                </div>
                <div className="text-[10px] text-stone-400 truncate italic">
                  {rider.heritage || rider.outfit}
                </div>
                <div
                  className="w-full h-1 rounded-full mt-1.5 opacity-80"
                  style={{ backgroundColor: rider.skinColor }}
                />
              </button>
            );
          }

          // Decorative checked quilt tiles for remaining slots
          return (
            <div
              key={`quilt-tile-${index}`}
              aria-hidden="true"
              className={`border p-3 rounded-lg flex items-center justify-center min-h-[105px] transition-opacity ${
                isEvenCheck
                  ? 'bg-neutral-950/40 border-pink-950/20 text-pink-950/40'
                  : 'bg-stone-950/30 border-pink-950/15 text-stone-900/40'
              }`}
            >
              <span className="text-[10px] font-mono tracking-widest uppercase opacity-30 text-pink-500">
                ✦
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BabylonFreeRidersGrid;
