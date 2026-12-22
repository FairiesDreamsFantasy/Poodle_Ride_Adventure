/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';

export interface TouchCommandsTriggerProps {
  onClick: () => void;
}

export const TouchCommandsTrigger: React.FC<TouchCommandsTriggerProps> = ({ onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="px-10 py-4 bg-pink-700 hover:bg-pink-600 text-white rounded-full font-bold text-xl transition-all shadow-lg shadow-pink-600/25 active:scale-95 text-center border border-pink-400/40 cursor-pointer"
      id="footer-touch-commands-btn"
    >
      Touch Commands
    </button>
  );
};
