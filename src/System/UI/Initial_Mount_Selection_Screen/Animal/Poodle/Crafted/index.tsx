/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import type { MountSelectionDescriptor } from '@/src/System/AI/Category/UI/InitialMountSelectionAI';
import { POODLE_CORE as AbigayCore } from '@/src/Characters/Poodles/Abigay_Rose_Kone/General';
import { POODLE_CORE as AnninneAmeliaCore } from '@/src/Characters/Poodles/Anninne-Amelia_Rose_Julisus/General';
import { POODLE_CORE as DymondCore } from '@/src/Characters/Poodles/Dymond_Daisy_Qin-Reynolds/General';
import { POODLE_CORE as AbigailCore } from '@/src/Characters/Poodles/Abigail_Marigold_Kenyatta/General';

export const CRAFTED_INITIAL_MOUNTS: MountSelectionDescriptor[] = [
  {
    id: 'abigay_rose_kone',
    name: 'Abigay Rose Kone',
    species: 'Poodle',
    category: 'Crafted',
    description: AbigayCore.identity.description,
    detailedNarration: `${AbigayCore.identity.description} ${AbigayCore.design.appearance}`,
    color: '#FFD1DC',
    shoulderHeightLabel: '6 feet',
    lengthLabel: '8 feet',
    noseStyle: 'Warm & Dry (Horizontal Oval, Mirror Shine)',
    barkProfile: 'BOW',
    gallopCadence: '1-2-3 (400ms)',
    babylonFree: true,
  },
  {
    id: 'anninne_amelia_rose_julisus',
    name: 'Anninne-Amelia Rose Julisus',
    species: 'Poodle',
    category: 'Crafted',
    description: AnninneAmeliaCore.identity.description,
    detailedNarration: `${AnninneAmeliaCore.identity.description} ${AnninneAmeliaCore.design.appearance}`,
    color: '#D2B48C',
    shoulderHeightLabel: '6 feet',
    lengthLabel: '8 feet',
    noseStyle: 'Warm & Dry (Mirror Shine)',
    barkProfile: 'BOW',
    gallopCadence: '1-2-3 (400ms)',
    babylonFree: true,
  },
  {
    id: 'dymond_daisy_qin_reynolds',
    name: 'Dymond Daisy Qin-Reynolds',
    species: 'Poodle',
    category: 'Crafted',
    description: DymondCore.identity.description,
    detailedNarration: `${DymondCore.identity.description} ${DymondCore.design.appearance}`,
    color: '#E0B0FF',
    shoulderHeightLabel: '6 feet',
    lengthLabel: '8 feet',
    noseStyle: 'Warm & Dry (Mirror Shine)',
    barkProfile: 'BOW',
    gallopCadence: '1-2-3 (400ms)',
    babylonFree: true,
  },
  {
    id: 'abigail_marigold_kenyatta',
    name: 'Abigail Marigold Kenyatta',
    species: 'Poodle',
    category: 'Crafted',
    description: AbigailCore.identity.description,
    detailedNarration: `${AbigailCore.identity.description} ${AbigailCore.design.appearance}`,
    color: '#F5DEB3',
    shoulderHeightLabel: '5.5 feet',
    lengthLabel: '7.5 feet',
    noseStyle: 'Warm & Dry (Mirror Shine)',
    barkProfile: 'BOW',
    gallopCadence: '1-2-3 (300ms)',
    babylonFree: true,
  },
];

export interface CraftedMountGridProps {
  mounts: MountSelectionDescriptor[];
  selectedMountId: string;
  onSelectMount: (mount: MountSelectionDescriptor) => void;
}

export const CraftedMountGrid: React.FC<CraftedMountGridProps> = ({
  mounts,
  selectedMountId,
  onSelectMount,
}) => {
  const totalSlots = 12;
  const cells = Array.from({ length: totalSlots }, (_, index) => {
    const row = Math.floor(index / 4);
    const col = index % 4;
    const isEvenCheck = (row + col) % 2 === 0;
    const mount = mounts[index] || null;
    return { index, isEvenCheck, mount };
  });

  return (
    <div
      className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 md:gap-3 w-full p-3 md:p-4 rounded-xl border border-pink-900/50 bg-black/80"
      id="Initial_Mount_Crafted_Grid"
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
                  ? 'bg-pink-500/25 border-pink-400 text-pink-200 shadow-[0_0_16px_rgba(236,72,153,0.45)]'
                  : isEvenCheck
                  ? 'bg-zinc-950/90 border-pink-900/50 text-stone-200 hover:border-pink-500/70'
                  : 'bg-rose-950/20 border-rose-900/30 text-stone-200 hover:border-pink-500/70'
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
              <div className="text-[11px] font-mono text-pink-300/90">
                {mount.shoulderHeightLabel} tall • {mount.gallopCadence}
              </div>
              <div className="text-[10px] text-stone-400 italic">
                Bark: {mount.barkProfile} • Babylon-Free
              </div>
            </button>
          );
        }

        return (
          <div
            key={`crafted-quilt-tile-${index}`}
            aria-hidden="true"
            className={`hidden lg:flex border p-4 rounded-lg items-center justify-center min-h-[104px] ${
              isEvenCheck
                ? 'bg-zinc-950/40 border-pink-950/30 text-pink-950/40'
                : 'bg-rose-950/10 border-rose-950/20 text-rose-950/30'
            }`}
          >
            <span className="text-[10px] font-mono uppercase opacity-40">✦</span>
          </div>
        );
      })}
    </div>
  );
};
