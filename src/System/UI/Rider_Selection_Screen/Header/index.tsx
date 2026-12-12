/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export interface RiderSelectionHeaderProps {
  onBack: () => void;
}

export const RiderSelectionHeader: React.FC<RiderSelectionHeaderProps> = ({ onBack }) => {
  return (
    <header className="mb-6 border-b border-pink-900/60 pb-4 text-center">
      <h1 className="text-3xl md:text-4xl font-black uppercase italic tracking-tighter text-pink-500">
        <button
          onClick={onBack}
          className="hover:text-pink-300 transition-colors cursor-pointer inline-block"
        >
          Poodle Ride Adventure
        </button>
      </h1>
      <p className="text-xs uppercase font-mono tracking-widest text-stone-400 mt-1">
        Rider Selection Foyer // Sovereign Craftsmanship
      </p>
    </header>
  );
};

export default RiderSelectionHeader;
