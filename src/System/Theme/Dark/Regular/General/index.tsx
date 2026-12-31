/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { RegularDarkHeader } from '../Header';
import { RegularDarkMain } from '../Main';
import { RegularDarkFooter } from '../Footer';
import { isOfflineDistroMode } from '../../../../Utilities/offlineDistro';

/**
 * System/Theme/Dark/Regular/General/index.tsx
 * Regular Dark Theme wrapper containing Header, Main (Menu Bar, Game View, HUD), and Footer.
 */

export interface RegularDarkThemeProps {
  headerComponent?: React.ReactNode;
  menuBarComponent?: React.ReactNode;
  gameViewComponent?: React.ReactNode;
  hudComponent?: React.ReactNode;
  footerComponent?: React.ReactNode;
  diagnosticsComponent?: React.ReactNode;
}

export const RegularDarkThemeGeneral: React.FC<RegularDarkThemeProps> = ({
  headerComponent,
  menuBarComponent,
  gameViewComponent,
  hudComponent,
  footerComponent,
  diagnosticsComponent,
}) => {
  const offlineDistro = isOfflineDistroMode();

  return (
    <div
      id="regular-dark-theme-container"
      className={
        offlineDistro
          ? 'h-screen w-screen overflow-hidden bg-black text-stone-100 flex flex-col p-0 m-0'
          : 'min-h-screen bg-black text-stone-100 flex flex-col justify-between p-4 space-y-4'
      }
    >
      {!offlineDistro && <RegularDarkHeader headerComponent={headerComponent} />}
      <RegularDarkMain
        menuBarComponent={menuBarComponent}
        hudComponent={hudComponent}
        gameViewComponent={gameViewComponent}
        diagnosticsComponent={diagnosticsComponent}
      />
      {!offlineDistro && <RegularDarkFooter footerComponent={footerComponent} />}
    </div>
  );
};
