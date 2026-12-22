/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import type { RiderCharacter } from '@/src/types';
import { UncategorizedRiderGridGeneral } from './General';

export * from './General';

export interface UncategorizedRiderGridProps {
  riders: RiderCharacter[];
  selectedRiderId: string;
  onSelect: (rider: RiderCharacter) => void;
}

export const UncategorizedRiderGrid: React.FC<UncategorizedRiderGridProps> = ({
  riders,
  selectedRiderId,
  onSelect,
}) => {
  const totalSlots = UncategorizedRiderGridGeneral.gridDimensions.totalSlots;
  const gridCells = Array.from({ length: totalSlots }, (_, index) => {
    const row = Math.floor(index / 8);
    const col = index % 8;
    const isEvenCheck = (row + col) % 2 === 0;
    const rider = riders[index] || null;
    return { index, isEvenCheck, rider };
  });

  return (
    <div className="w-full flex justify-center my-2 md:my-4" id="Rider_Selection_Uncategorized_Quilt">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-8 gap-2.5 md:gap-3 w-full p-3 md:p-4 rounded-xl border border-amber-900/50 bg-black/80">
        {gridCells.map(({ index, isEvenCheck, rider }) => {
          if (rider) {
            const riderId = (rider.id || rider.name).toLowerCase();
            const isActive =
              selectedRiderId.toLowerCase() === riderId ||
              selectedRiderId.toLowerCase() === rider.name.toLowerCase();
            return (
              <button
                key={rider.id}
                type="button"
                onClick={() => onSelect(rider)}
                aria-pressed={isActive}
                className={`cursor-pointer border p-3 rounded-lg text-left transition duration-150 flex flex-col justify-between min-h-[96px] ${
                  isActive
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.35)]'
                    : isEvenCheck
                    ? 'bg-zinc-950/90 border-amber-900/50 text-stone-200 hover:border-amber-500/70'
                    : 'bg-stone-900/40 border-stone-800/60 text-stone-200 hover:border-amber-500/70'
                }`}
              >
                <div className="flex items-center justify-between gap-1 w-full mb-1">
                  <span className="font-bold text-sm truncate">{rider.name}</span>
                </div>
                <div className="text-[11px] font-mono text-amber-300/90 truncate">
                  {rider.height}
                </div>
                <div className="text-[10px] text-stone-400 truncate italic">
                  {rider.heritage || rider.outfit}
                </div>
              </button>
            );
          }

          return (
            <div
              key={`uncategorized-quilt-tile-${index}`}
              aria-hidden="true"
              className={`hidden md:flex border p-3 rounded-lg items-center justify-center min-h-[96px] ${
                isEvenCheck
                  ? 'bg-zinc-950/40 border-amber-950/30 text-amber-950/40'
                  : 'bg-stone-950/20 border-stone-900/30 text-stone-800/40'
              }`}
            >
              <span className="text-[10px] font-mono uppercase opacity-40">✦</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
