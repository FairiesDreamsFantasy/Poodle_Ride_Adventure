/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';

export const POODLE_RIDE_GITHUB_URL =
  'https://github.com/FairiesDreamsFantasy/Poodle_Ride_Adventure';

export const ExploreGitHubTrigger: React.FC = () => {
  const handleOpenGitHub = () => {
    if (typeof document === 'undefined') return;
    const link = document.createElement('a');
    link.href = POODLE_RIDE_GITHUB_URL;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <button
      type="button"
      onClick={handleOpenGitHub}
      className="px-10 py-4 bg-white/10 text-white/70 hover:bg-white hover:text-black font-bold rounded-full transition-all backdrop-blur-sm border border-white/15 uppercase tracking-widest text-lg cursor-pointer"
      id="footer-github-source-btn"
    >
      Explore Our Source Code On GitHub
    </button>
  );
};
