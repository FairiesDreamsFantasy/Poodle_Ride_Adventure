/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { GeminiBuildingBlockWorldGenerator } from '../Generator';
import { GeminiBuildingBlockRegistry } from '../Registry';
import { GeminiBuildingBlockValidator } from '../Validator';

/**
 * System/AI/External/Gemini/Components/Building_Blocks/General/index.tsx
 *
 * Enhanced AI-Generated Building Blocks Panel and Pre-Generation Engine.
 */

export const GeminiBuildingBlocksGeneral: React.FC = () => {
  const blocks = GeminiBuildingBlockRegistry.getAll();
  const sampleManifest = GeminiBuildingBlockWorldGenerator.preGenerateWorld(1, 'Equestrian Sanctuary');
  const validation = GeminiBuildingBlockValidator.validateManifest(sampleManifest);

  return (
    <div id="gemini-building-blocks-container" className="p-4 bg-slate-900 rounded-xl border border-amber-500/30 text-xs font-mono text-amber-200 space-y-3">
      <div className="flex items-center justify-between border-b border-amber-500/20 pb-2">
        <span className="font-bold text-amber-400">Gemini AI Building Blocks Engine</span>
        <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 rounded text-[10px]">
          {blocks.length} Archetypes • {validation.valid ? 'Graph Connected' : 'Repair Pending'}
        </span>
      </div>
      <div>
        <p className="text-slate-300 mb-2">Pre-Generated Multi-Sector Lineup Preview ({sampleManifest.worldName}):</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {sampleManifest.blocks.map((block, idx) => (
            <div key={block.id} className="p-2 bg-slate-800 rounded border border-slate-700">
              <div className="font-semibold text-amber-300">Sector {idx + 1}: {block.name}</div>
              <div className="text-slate-400 text-[10px]">Category: {block.category} • {block.widthFeet}ft × {block.lengthFeet}ft • {block.surfaceType}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
