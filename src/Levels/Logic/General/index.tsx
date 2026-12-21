/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { useLevelLogic } from '../Store';

export * from '../Types';
export * from '../Store';

export const LevelLogicDisplay: React.FC = () => {
  const { currentWorld, currentLevel, gameMode } = useLevelLogic();
  return (
    <div id="level-logic-display" className="p-2 border border-slate-700 rounded text-xs font-mono">
      <span className="font-bold text-sky-400">Level State:</span> World {currentWorld}, Level {currentLevel} ({gameMode})
    </div>
  );
};
