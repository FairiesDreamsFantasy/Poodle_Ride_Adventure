/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Level 0: The Beginning
 * Entry point for the first level of the adventure.
 */
export * from '@/src/Arena/Manorsville/Rasta-Manor';
export * as VanityHouse from '@/src/Main_Game/World/0/Levels/Level_0/Vanity_House';
export * as PortalTunnel from '@/src/Roads_and_Tunnels/Portal_Tunnel';



export const LEVEL_0_CONFIG = {
  id: 0,
  name: "Level 0",
  startingPoint: true,
};
