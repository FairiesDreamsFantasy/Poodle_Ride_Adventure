/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface RiderUIConfig {
  quiltColumns: number;
  quiltRows: number;
  totalSlots: number;
  silentScreens: boolean;
  defaultTab: "Babylon-Free" | "Not_Yet_Categorized";
}

export const RiderSelectionScreenGeneralAI: RiderUIConfig = {
  quiltColumns: 8,
  quiltRows: 6,
  totalSlots: 48,
  silentScreens: true,
  defaultTab: "Babylon-Free"
};
