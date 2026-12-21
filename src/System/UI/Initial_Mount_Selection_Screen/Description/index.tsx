/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import type { MountSelectionDescriptor } from '@/src/System/AI/Category/UI/InitialMountSelectionAI';
import { MountNarrationEngine } from '@/src/System/AI/In-Game/Category/Accessibility/Narration/Animal';

export interface MountDescriptionPanelProps {
  mount: MountSelectionDescriptor;
  selectedRiderName?: string;
}

export const MountDescriptionPanel: React.FC<MountDescriptionPanelProps> = ({
  mount,
  selectedRiderName,
}) => {
  const narrationSummary = MountNarrationEngine.compileMountProfile(mount.name);

  return (
    <section
      aria-label="Mount Description"
      id="Mount_Description_Panel"
      className="w-full rounded-xl border border-pink-900/60 bg-zinc-950/90 p-5 md:p-6 space-y-4 text-stone-200"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-pink-900/40 pb-3">
        <div className="flex items-center gap-3">
          <span
            className="w-7 h-7 rounded-full border-2 border-white/40 shrink-0"
            style={{ backgroundColor: mount.color }}
            aria-hidden="true"
          />
          <div>
            <h3 className="text-2xl font-black text-pink-300 tracking-tight">{mount.name}</h3>
            <p className="text-xs font-mono uppercase tracking-widest text-stone-400">
              {mount.species} • {mount.category} • {mount.babylonFree ? 'Babylon-Free' : 'Babylonian Isolation'}
            </p>
          </div>
        </div>
        {selectedRiderName && (
          <div className="px-3 py-1.5 rounded-lg border border-pink-900/50 bg-black/60 text-xs font-mono text-pink-300">
            Selected Rider: {selectedRiderName}
          </div>
        )}
      </div>

      <p className="text-sm md:text-base leading-relaxed text-stone-200">
        {mount.detailedNarration || mount.description}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs md:text-sm">
        <div className="p-3 rounded-lg bg-black/50 border border-white/10">
          <span className="block font-mono uppercase text-[10px] text-pink-400">Height</span>
          <span>{mount.shoulderHeightLabel}</span>
        </div>
        <div className="p-3 rounded-lg bg-black/50 border border-white/10">
          <span className="block font-mono uppercase text-[10px] text-pink-400">Length</span>
          <span>{mount.lengthLabel}</span>
        </div>
        <div className="p-3 rounded-lg bg-black/50 border border-white/10">
          <span className="block font-mono uppercase text-[10px] text-pink-400">Nose Style</span>
          <span>{mount.noseStyle}</span>
        </div>
        <div className="p-3 rounded-lg bg-black/50 border border-white/10">
          <span className="block font-mono uppercase text-[10px] text-pink-400">Bark &amp; Gait</span>
          <span>
            {mount.barkProfile === 'BOW'
              ? 'BOW Elegant Bark'
              : mount.barkProfile === 'Classic_A'
              ? 'Classic_A Elegant Bark'
              : 'Ordinary Non-Elegant Bark'} • {mount.gallopCadence}
          </span>
        </div>
      </div>

      <p className="text-xs text-stone-400 border-t border-white/10 pt-3">
        {narrationSummary}
      </p>
    </section>
  );
};
