/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <stdint.h>
#include <stdbool.h>

typedef struct {
  int32_t sector_index;
  int32_t width_feet;
  int32_t length_feet;
  bool allow_south_portal;
} PraSmartSectorHeader;

int32_t pra_sector_perimeter_feet(const PraSmartSectorHeader* s) {
  if (!s) return 0;
  return (s->width_feet + s->length_feet) * 2;
}

bool pra_sector_invariant_ok(const PraSmartSectorHeader* s) {
  if (!s) return false;
  if (s->sector_index == 0 && s->allow_south_portal) return false;
  return s->width_feet >= 80 && s->length_feet >= 80;
}
