/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MountUIConfig {
  itemsPerPage: number;
  maxNumericButtons: number;
  silentScreen: boolean;
  enableBarkOnSelection: boolean;
}

export const InitialMountSelectionScreenGeneralAI: MountUIConfig = {
  itemsPerPage: 8,
  maxNumericButtons: 6,
  silentScreen: true,
  enableBarkOnSelection: true
};
