/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { CentralGlassNorthDimensionsRegistry } from './Dimensions';

/**
 * North Segment Registry for Central Glass and Brass Barrier
 */
export const CentralGlassNorthRegistry = {
  id: 'Central_Glass_North_Segment',
  name: 'North segment of the barrier',
  description: 'The north boundary segment of the glass barrier, spanning from x36 y36 to x764 y36.',
  dimensions: CentralGlassNorthDimensionsRegistry,
};

export default CentralGlassNorthRegistry;
