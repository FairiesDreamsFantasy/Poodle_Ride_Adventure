/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <stdint.h>

typedef struct {
  int32_t width_feet;
  int32_t length_feet;
  int32_t door_gap_feet;
} PraBuildingBlockMetrics;

int32_t pra_block_footprint_sqft(const PraBuildingBlockMetrics* m) {
  if (!m) return 0;
  return m->width_feet * m->length_feet;
}

int32_t pra_snap_feet(int32_t coord, int32_t step) {
  if (step <= 1) return coord;
  return ((coord + (step / 2)) / step) * step;
}
