/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { SmartWorldManager } from '@/src/System/AI/External/Gemini/World/Smart_World';
import { SmartLevelsSorter } from '@/src/System/AI/External/Gemini/World/Smart_Levels';

export const GeminiRootWorldGeneral: React.FC = () => {
  const sortedLevels = SmartLevelsSorter.getSortedActiveAndSavedArenas('id');
  const worldBlocks = SmartWorldManager.buildSmartWorldDirectory(
    sortedLevels.map((item) => item.arena),
    'id'
  );

  return (
    <div id="gemini-root-world-container" className="p-2 border border-indigo-500/30 rounded text-xs font-mono">
      <span className="font-bold text-indigo-300">Gemini Smart_World & Smart_Levels:</span>{' '}
      {worldBlocks.length} world block(s), {sortedLevels.length} sorted arena(s)
    </div>
  );
};
