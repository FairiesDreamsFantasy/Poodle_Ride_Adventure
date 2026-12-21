/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import type { RiderCharacter } from '@/src/types';
import { RiderNarrationEngine } from '@/src/System/AI/In-Game/Category/Accessibility/Narration/Rider';

export interface RiderDescriptionPanelProps {
  rider: RiderCharacter;
}

export const RiderDescriptionPanel: React.FC<RiderDescriptionPanelProps> = ({ rider }) => {
  const narrationSummary = RiderNarrationEngine.compileRiderPersonProfile(rider);

  return (
    <section
      aria-label="Rider Description"
      id="Rider_Description_Panel"
      className="w-full rounded-xl border border-pink-900/60 bg-zinc-950/90 p-5 md:p-6 space-y-4 text-stone-200"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-pink-900/40 pb-3">
        <div>
          <h3 className="text-2xl font-black text-pink-300 tracking-tight">{rider.name}</h3>
          <p className="text-xs font-mono uppercase tracking-widest text-stone-400">
            Category: {rider.isBabylonFree ? 'Babylon-Free' : 'Uncategorized'}
          </p>
        </div>
        {rider.povSpec && (
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg border border-white/10 bg-black/60">
            <span
              className="w-5 h-5 rounded border border-white/30"
              style={{ backgroundColor: rider.povSpec.handsSkinColor }}
              title={`Hand skin tone ${rider.povSpec.handsSkinColor}`}
            />
            <span
              className="w-5 h-5 rounded border border-white/30"
              style={{ backgroundColor: rider.povSpec.sleevesColor }}
              title={`Sleeve color ${rider.povSpec.sleevesColor}`}
            />
            <span className="text-xs font-mono text-stone-300">
              POV Sleeve: {rider.povSpec.sleevePattern || 'solid'}
            </span>
          </div>
        )}
      </div>

      <p className="text-sm md:text-base leading-relaxed text-stone-200">
        {rider.description || narrationSummary}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs md:text-sm">
        <div className="p-3 rounded-lg bg-black/50 border border-white/10">
          <span className="block font-mono uppercase text-[10px] text-pink-400">Height</span>
          <span>{rider.height}</span>
        </div>
        <div className="p-3 rounded-lg bg-black/50 border border-white/10">
          <span className="block font-mono uppercase text-[10px] text-pink-400">Ethnicity</span>
          <span>{rider.ethnicity}</span>
        </div>
        <div className="p-3 rounded-lg bg-black/50 border border-white/10">
          <span className="block font-mono uppercase text-[10px] text-pink-400">Heritage</span>
          <span>{rider.heritage}</span>
        </div>
        <div className="p-3 rounded-lg bg-black/50 border border-white/10">
          <span className="block font-mono uppercase text-[10px] text-pink-400">Hair</span>
          <span>{rider.hair}</span>
        </div>
        <div className="p-3 rounded-lg bg-black/50 border border-white/10">
          <span className="block font-mono uppercase text-[10px] text-pink-400">Outfit</span>
          <span>{rider.outfit}</span>
        </div>
        <div className="p-3 rounded-lg bg-black/50 border border-white/10">
          <span className="block font-mono uppercase text-[10px] text-pink-400">Footwear</span>
          <span>{rider.shoes}</span>
        </div>
      </div>

      <p className="text-xs text-stone-400 border-t border-white/10 pt-3">
        {narrationSummary}
      </p>
    </section>
  );
};
