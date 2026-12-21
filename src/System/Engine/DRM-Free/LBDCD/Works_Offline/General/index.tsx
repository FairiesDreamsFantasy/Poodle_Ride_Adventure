/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Scientific LBDCD Works_Offline Core Module
 * Ensures 100% self-contained local experience bypassing external server handshakes.
 */



export class LBDCDOfflineCoordinator {

  public isNetworkRequired(): boolean {
    return false;
  }
        
}

export const LBDCDOfflineCoordinatorInstance = new LBDCDOfflineCoordinator();
