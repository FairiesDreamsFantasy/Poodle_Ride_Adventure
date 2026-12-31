/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { isOfflineDistroMode } from '../../../../../../Utilities/offlineDistro';

export interface RegularDarkGameViewProps {
  gameViewComponent?: React.ReactNode;
}

export const RegularDarkGameViewGeneral: React.FC<RegularDarkGameViewProps> = ({ gameViewComponent }) => {
  const offlineDistro = isOfflineDistroMode();
  if (!gameViewComponent) return null;
  return (
    <div
      id="regular-dark-game-view-container"
      className={
        offlineDistro
          ? 'w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden'
          : 'w-full flex-1 flex items-center justify-center'
      }
    >
      {gameViewComponent}
    </div>
  );
};
