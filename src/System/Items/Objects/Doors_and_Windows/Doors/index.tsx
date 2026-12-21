/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Items/Objects/Doors_and_Windows/Doors/index.tsx
 * Doors metadata and descriptions.
 */

export const NORTH_DOOR_NAME = 'North Door';
export const NORTH_DOOR_DESCRIPTION = 'A grand mahogany door with brass handles and beautiful glass panes.';

export const SOUTH_DOOR_NAME = 'South Door';
export const SOUTH_DOOR_DESCRIPTION = 'A set of beautiful rainbow glass double doors.';

export const CELLAR_DOOR_NAME = 'Cellar Door';
export const CELLAR_DOOR_DESCRIPTION = 'A sturdy wooden hatch door with iron hinges leading down to the cellar.';

export const DOORS_METADATA = {
  north: {
    name: NORTH_DOOR_NAME,
    description: NORTH_DOOR_DESCRIPTION
  },
  south: {
    name: SOUTH_DOOR_NAME,
    description: SOUTH_DOOR_DESCRIPTION
  },
  cellar: {
    name: CELLAR_DOOR_NAME,
    description: CELLAR_DOOR_DESCRIPTION
  }
};

export default DOORS_METADATA;
