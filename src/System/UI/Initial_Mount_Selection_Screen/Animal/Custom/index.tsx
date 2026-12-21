/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import type { MountSelectionDescriptor } from '@/src/System/AI/Category/UI/InitialMountSelectionAI';

export const CUSTOM_INITIAL_MOUNTS: MountSelectionDescriptor[] = [];

export interface CustomMountGridProps {
  mounts: MountSelectionDescriptor[];
  selectedMountId: string;
  onSelectMount: (mount: MountSelectionDescriptor) => void;
}

export const CustomMountGrid: React.FC<CustomMountGridProps> = ({
  mounts,
  selectedMountId,
  onSelectMount,
}) => {
  if (mounts.length === 0) {
    return (
      <div
        id="Initial_Mount_Custom_Grid"
        className="w-full p-6 rounded-xl border border-dashed border-purple-800/60 bg-black/70 text-center space-y-2 text-stone-300"
      >
        <p className="font-bold text-purple-300 uppercase tracking-wider text-sm">
          Other Animals &amp; Custom Creatures Slot Ready
        </p>
        <p className="text-xs text-stone-400 max-w-xl mx-auto">
          No custom creatures or non-poodle companion animals are registered yet. Future species and custom mounts added to the Mount Registry will appear here automatically.
        </p>
      </div>
    );
  }

  return (
    <div
      id="Initial_Mount_Custom_Grid"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full p-4 rounded-xl border border-purple-900/50 bg-black/80"
    >
      {mounts.map((mount) => {
        const isActive = selectedMountId === mount.id;
        return (
          <button
            key={mount.id}
            type="button"
            onClick={() => onSelectMount(mount)}
            aria-pressed={isActive}
            className={`cursor-pointer border p-4 rounded-lg text-left transition duration-150 flex flex-col justify-between min-h-[104px] ${
              isActive
                ? 'bg-purple-500/25 border-purple-400 text-purple-100'
                : 'bg-zinc-950/90 border-purple-900/50 text-stone-200 hover:border-purple-500/70'
            }`}
          >
            <span className="font-bold text-sm md:text-base">{mount.name}</span>
            <span className="text-[11px] font-mono text-purple-300">{mount.species}</span>
          </button>
        );
      })}
    </div>
  );
};
