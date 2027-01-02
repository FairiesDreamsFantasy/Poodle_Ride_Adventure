/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  SKY_FOYER_DIMENSIONS,
  REGISTERED_SKY_FOYER_DIMENSIONS,
} from './Dimensions';

export { SKY_FOYER_DIMENSIONS, REGISTERED_SKY_FOYER_DIMENSIONS };

/**
 * Canonical Sky Foyer Mezzanine Description (Zero-Dependency Registry Leaf)
 */
export const SKY_FOYER_DESCRIPTION = {
  id: 'sky_foyer_mezzanine',
  name: 'Sky Foyer Mezzanine',
  type: 'Mezzanine',
  dimensions: SKY_FOYER_DIMENSIONS,
  description:
    'An elevated perimeter walkway 25 feet above the Floor Foyer, enclosed by 7-foot brass-railed glass barriers overlooking the pink-and-white checkered floor below and linked by the 19.5-foot Sky Ramp.',
};

/**
 * Registry of Sky Foyer Description
 */
export const REGISTERED_SKY_FOYER_DESCRIPTION = {
  id: SKY_FOYER_DESCRIPTION.id,
  name: SKY_FOYER_DESCRIPTION.name,
  type: SKY_FOYER_DESCRIPTION.type,
  description: SKY_FOYER_DESCRIPTION.description,
  dimensions: REGISTERED_SKY_FOYER_DIMENSIONS,
};

export default REGISTERED_SKY_FOYER_DESCRIPTION;
