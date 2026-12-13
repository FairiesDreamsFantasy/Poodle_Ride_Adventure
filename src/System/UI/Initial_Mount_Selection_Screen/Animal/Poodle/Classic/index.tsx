import React from 'react';
import type { MountSelectionDescriptor } from '@/src/System/AI/Category/UI/InitialMountSelectionAI';
import { CLASSIC_WHITE_POODLE_DESCRIPTION } from '@/src/Characters/Poodles/Classic/White_Poodle/Description';

export const CLASSIC_INITIAL_MOUNTS: MountSelectionDescriptor[] = [
  {
    id: 'white_poodle',
    name: 'Classic White Poodle',
    species: 'Poodle',
    category: 'Classic',
    description:
      'The authentic classic white female companion poodle with classic elegant bark synthesis (Classic_A) and graceful proportions.',
    detailedNarration: CLASSIC_WHITE_POODLE_DESCRIPTION,
    color: '#F8F8FF',
    shoulderHeightLabel: 'Classic Riding Scale',
    lengthLabel: 'Classic riding length',
    noseStyle: 'Classic Refined Nose',
    barkProfile: 'Classic_A',
    gallopCadence: 'Classic Gallop',
    babylonFree: true,
  },
  {
    id: 'olga_olivia',
    name: 'Olga-Olivia',
    species: 'Poodle',
    category: 'Classic',
    description:
      'A Babylonian companion featuring cold wet nose, chaotic 2-D movements, and strictly isolated non-elegant audio.',
    detailedNarration:
      'Olga-Olivia is a strictly isolated Babylonian classic poodle using independent non-elegant audio and chaotic 2-D stepping without the 1-2-3 gallop or crafted/classic elegant bark system.',
    color: '#708090',
    shoulderHeightLabel: 'Standard Companion',
    lengthLabel: 'Compact length',
    noseStyle: 'Cold & Wet (Standardization C)',
    barkProfile: 'NonElegant',
    gallopCadence: 'Non-Elegant Step',
    babylonFree: false,
  },
];

export interface ClassicMountGridProps {
  mounts: MountSelectionDescriptor[];
  selectedMountId: string;
  onSelectMount: (mount: MountSelectionDescriptor) => void;
}

export const ClassicMountGrid: React.FC<ClassicMountGridProps> = ({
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
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full p-4 rounded-xl border border-sky-900/50 bg-black/80"
      id="Initial_Mount_Classic_Grid"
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
                  ? 'bg-sky-500/25 border-sky-300 text-sky-100 shadow-[0_0_16px_rgba(56,189,248,0.4)]'
                  : isEvenCheck
                  ? 'bg-zinc-950/90 border-sky-900/50 text-stone-200 hover:border-sky-400/70'
                  : 'bg-slate-900/50 border-slate-800/70 text-stone-200 hover:border-sky-400/70'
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
              <div className="text-[11px] font-mono text-sky-300/90">
                {mount.shoulderHeightLabel}
              </div>
              <div className="text-[10px] text-stone-400 italic">
                Bark: {mount.barkProfile === 'Classic_A' ? 'Classic Elegant' : 'Isolated Non-Elegant'}
              </div>
            </button>
          );
        }

        return (
          <div
            key={`classic-quilt-tile-${index}`}
            aria-hidden="true"
            className={`border p-4 rounded-lg flex items-center justify-center min-h-[104px] ${
              isEvenCheck
                ? 'bg-zinc-950/40 border-sky-950/30 text-sky-950/40'
                : 'bg-slate-950/20 border-slate-900/30 text-slate-800/40'
            }`}
          >
            <span className="text-[10px] font-mono uppercase opacity-40">✦</span>
          </div>
        );
      })}
    </div>
  );
};
