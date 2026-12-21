/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';

export const InitialMountSelectionFooter: React.FC = () => {
  return (
    <footer
      id="Footer"
      className="w-full max-w-6xl mx-auto mt-10 pt-5 border-t border-pink-950/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-stone-400 uppercase tracking-widest"
    >
      <span>Poodle Ride Adventure v0.9.9.9.1</span>
      <span>Crafted, Classic &amp; Future Mount Registry</span>
      <span>Fairies Dreams &amp; Fantasy</span>
    </footer>
  );
};
