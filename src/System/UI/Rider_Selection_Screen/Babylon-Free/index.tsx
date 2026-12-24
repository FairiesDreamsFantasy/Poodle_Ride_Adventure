/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import type { RiderCharacter } from '@/src/types';
import { BabylonFreeRiderGridGeneral } from './General';

export * from './General';

export interface BabylonFreeRiderGridProps {
  riders: RiderCharacter[];
  selectedRiderId: string;
  onSelect: (rider: RiderCharacter) => void;
}

export const BabylonFreeRiderGrid: React.FC<BabylonFreeRiderGridProps> = ({
  riders,
  selectedRiderId,
  onSelect,
}) => {
  const totalSlots = BabylonFreeRiderGridGeneral.gridDimensions.totalSlots;
  const gridCells = Array.from({ length: totalSlots }, (_, index) => {
    const row = Math.floor(index / 8);
    const col = index % 8;
    const isEvenCheck = (row + col) % 2 === 0;
    const rider = riders[index] || null;
    return { index, isEvenCheck, rider };
  });

  return (
    <div className="w-full flex justify-center my-2 md:my-4" id="Rider_Selection_Babylon_Free_Quilt">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-8 gap-2.5 md:gap-3 w-full p-3 md:p-4 rounded-xl border border-pink-900/50 bg-black/80">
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
                    ? 'bg-pink-500/25 border-pink-400 text-pink-200 shadow-[0_0_15px_rgba(236,72,153,0.4)]'
                    : isEvenCheck
                    ? 'bg-zinc-950/90 border-pink-900/50 text-stone-200 hover:border-pink-500/70'
                    : 'bg-emerald-950/20 border-emerald-900/30 text-stone-200 hover:border-pink-500/70'
                }`}
              >
                <div className="flex items-center justify-between gap-1 w-full mb-1">
                  <span className="font-bold text-sm truncate">{rider.name}</span>
                  {rider.povSpec && (
                    <span
                      className="w-3 h-3 rounded-full border border-white/40 shrink-0"
                      style={{ backgroundColor: rider.povSpec.sleevesColor }}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="text-[11px] font-mono text-pink-300/90 truncate">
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
              key={`babylon-free-quilt-tile-${index}`}
              aria-hidden="true"
              className={`hidden md:flex border p-3 rounded-lg items-center justify-center min-h-[96px] ${
                isEvenCheck
                  ? 'bg-zinc-950/40 border-pink-950/30 text-pink-950/40'
                  : 'bg-emerald-950/10 border-emerald-950/20 text-emerald-950/30'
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
