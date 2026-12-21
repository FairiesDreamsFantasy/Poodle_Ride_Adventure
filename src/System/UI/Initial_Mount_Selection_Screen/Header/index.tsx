/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';

export interface InitialMountSelectionHeaderProps {
  onBackToLanding: () => void;
}

export const InitialMountSelectionHeader: React.FC<InitialMountSelectionHeaderProps> = ({
  onBackToLanding,
}) => {
  return (
    <header
      id="header"
      className="w-full max-w-6xl mx-auto mb-6 pb-4 border-b border-pink-900/60 flex items-center justify-between"
    >
      <h1 className="text-2xl md:text-3xl font-black tracking-tight text-pink-400">
        <button
          type="button"
          onClick={onBackToLanding}
          className="text-left hover:text-pink-300 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 rounded"
        >
          Poodle Ride Adventure
        </button>
      </h1>
    </header>
  );
};
