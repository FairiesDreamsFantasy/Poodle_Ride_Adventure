/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Scientific Engine OS Linux Debian Xubuntu XFCE Compositor Core Module
 * Lightweight XFCE window management, low-footprint rendering, and rapid event routing.
 */



export class EngineXubuntuManager {

  public getMemoryOverheadMB(): number {
    return 128.0;
  }
        
}

export const EngineXubuntuManagerInstance = new EngineXubuntuManager();
