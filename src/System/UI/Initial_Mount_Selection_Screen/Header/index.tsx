/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export interface MountSelectionHeaderProps {
  onBack: () => void;
}

export const MountSelectionHeader: React.FC<MountSelectionHeaderProps> = ({ onBack }) => {
  return (
    <header className="mb-6 flex justify-between items-center border-b border-pink-900/60 pb-4">
      <div>
        <h1 className="text-2xl md:text-3xl font-black uppercase italic tracking-tighter text-pink-500">
          <button
            onClick={onBack}
            className="hover:text-pink-300 transition-colors cursor-pointer text-left"
          >
            Poodle Ride Adventure
          </button>
        </h1>
        <p className="text-xs uppercase font-mono tracking-widest text-stone-400 mt-0.5">
          Mount Selection Screen // Step 2 of 2
        </p>
      </div>

      <button
        onClick={onBack}
        className="text-xs font-mono uppercase tracking-widest px-3 py-1.5 rounded border border-pink-900 bg-neutral-950 text-pink-400 hover:bg-pink-950 transition-colors"
      >
        Change Rider
      </button>
    </header>
  );
};

export default MountSelectionHeader;
