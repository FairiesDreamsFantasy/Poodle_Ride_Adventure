/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { RegularDarkMenuBar } from '../Menu_Bar';
import { RegularDarkHUD } from '../HUD';
import { RegularDarkGameView } from '../Game_View';
import { isOfflineDistroMode } from '../../../../../Utilities/offlineDistro';

export interface RegularDarkMainProps {
  menuBarComponent?: React.ReactNode;
  gameViewComponent?: React.ReactNode;
  hudComponent?: React.ReactNode;
  diagnosticsComponent?: React.ReactNode;
}

export const RegularDarkMainGeneral: React.FC<RegularDarkMainProps> = ({
  menuBarComponent,
  gameViewComponent,
  hudComponent,
  diagnosticsComponent,
}) => {
  const offlineDistro = isOfflineDistroMode();

  return (
    <main
      id="regular-dark-main-content"
      className={
        offlineDistro
          ? 'flex-1 min-h-0 flex flex-col w-full gap-0 overflow-hidden'
          : 'flex-1 flex flex-col gap-4 max-w-7xl mx-auto w-full'
      }
    >
      <RegularDarkMenuBar menuBarComponent={menuBarComponent} />
      <RegularDarkHUD hudComponent={hudComponent} />
      <RegularDarkGameView gameViewComponent={gameViewComponent} />
      {diagnosticsComponent}
    </main>
  );
};
