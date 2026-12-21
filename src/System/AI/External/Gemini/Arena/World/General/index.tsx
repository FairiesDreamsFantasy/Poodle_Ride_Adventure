/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WildcardWorld } from '@/src/System/AI/External/Gemini/Arena/World/_Wildcard_';

/**
 * System/AI/External/Gemini/Arena/World/General/index.tsx
 * Gemini World container for AI Generated Arenas.
 */

export const GeminiWorldGeneral: React.FC = () => {
  return (
    <div id="gemini-world-general-container" className="p-2 border border-stone-800 rounded">
      <WildcardWorld />
    </div>
  );
};
