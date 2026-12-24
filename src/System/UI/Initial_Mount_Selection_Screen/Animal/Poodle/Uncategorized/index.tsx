/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import type { MountSelectionDescriptor } from '@/src/System/AI/Category/UI/InitialMountSelectionAI';
import { OLGA_OLIVIA_DESCRIPTION } from '@/src/Characters/Poodles/Olga-Olivia_Jospehs/General';

export const UNCATEGORIZED_INITIAL_MOUNTS: MountSelectionDescriptor[] = [
  {
    id: 'olga_olivia',
    name: 'Olga-Olivia',
    species: 'Poodle',
    category: 'Uncategorized',
    description:
      'An uncategorized Babylonian real-world poodle with a cold wet nose, standalone ordinary poodle bark/jump/step sounds, fixed Set Gait System, and isolated non-elegant animations.',
    detailedNarration: `${OLGA_OLIVIA_DESCRIPTION} Placed in Uncategorized because she is neither Crafted nor Classic—she uses her own ordinary real-world poodle sound system, fixed Set Gait System, non-crafted jump system, and isolated 2-D/Simulated 3-D/3-D animations.`,
    color: '#708090',
    shoulderHeightLabel: '4 ft Shoulder (Uncategorized)',
    lengthLabel: '5 ft Compact Length',
    noseStyle: 'Cold & Wet (Standardization C)',
    barkProfile: 'NonElegant',
    gallopCadence: 'Fixed Set Gait (Stroll / Walk / Trot / Bound)',
    babylonFree: false,
  },
];

export interface UncategorizedMountGridProps {
  mounts: MountSelectionDescriptor[];
  selectedMountId: string;
  onSelectMount: (mount: MountSelectionDescriptor) => void;
}

export const UncategorizedMountGrid: React.FC<UncategorizedMountGridProps> = ({
  mounts,
  selectedMountId,
  onSelectMount,
}) => {
  const totalSlots = 8;
  const cells = Array.from({ length: totalSlots }, (_, index) => {
    const row = Math.floor(index / 4);
    const col = index % 4;
    const isEvenCheck = (row + col) % 2 === 0;
    const mount = mounts[index] || null;
    return { index, isEvenCheck, mount };
  });

  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full p-4 rounded-xl border border-zinc-700/60 bg-black/80"
      id="Initial_Mount_Uncategorized_Grid"
    >
      {cells.map(({ index, isEvenCheck, mount }) => {
        if (mount) {
          const isActive =
            selectedMountId === mount.id ||
            selectedMountId.toLowerCase() === mount.name.toLowerCase();
          return (
            <button
              key={mount.id}
              type="button"
              onClick={() => onSelectMount(mount)}
              aria-pressed={isActive}
              className={`cursor-pointer border p-4 rounded-lg text-left transition duration-150 flex flex-col justify-between min-h-[104px] ${
                isActive
                  ? 'bg-zinc-600/35 border-zinc-300 text-zinc-100 shadow-[0_0_16px_rgba(161,161,170,0.4)]'
                  : isEvenCheck
                  ? 'bg-zinc-950/90 border-zinc-700/60 text-stone-200 hover:border-zinc-400/70'
                  : 'bg-neutral-900/60 border-neutral-800/70 text-stone-200 hover:border-zinc-400/70'
              }`}
            >
              <div className="flex items-center justify-between gap-2 w-full mb-1">
                <span className="font-bold text-sm md:text-base">{mount.name}</span>
                <span
                  className="w-4 h-4 rounded-full border border-white/40 shrink-0"
                  style={{ backgroundColor: mount.color }}
                  aria-hidden="true"
                />
              </div>
              <div className="text-[11px] font-mono text-zinc-300/90">
                {mount.shoulderHeightLabel}
              </div>
              <div className="text-[10px] text-stone-400 italic">
                Bark: Ordinary Non-Elegant (Isolated)
              </div>
            </button>
          );
        }

        return (
          <div
            key={`uncategorized-quilt-tile-${index}`}
            aria-hidden="true"
            className={`hidden lg:flex border p-4 rounded-lg items-center justify-center min-h-[104px] ${
              isEvenCheck
                ? 'bg-zinc-950/40 border-zinc-800/40 text-zinc-800/50'
                : 'bg-neutral-950/20 border-neutral-900/30 text-neutral-800/40'
            }`}
          >
            <span className="text-[10px] font-mono uppercase opacity-40">✦</span>
          </div>
        );
      })}
    </div>
  );
};
