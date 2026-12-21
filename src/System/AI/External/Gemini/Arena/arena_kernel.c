/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <stdint.h>

typedef struct {
  int32_t width_feet;
  int32_t length_feet;
  int32_t spawn_x;
  int32_t spawn_y;
} PraArenaBlueprintC;

int32_t pra_arena_midpoint_span(const PraArenaBlueprintC* bp) {
  if (!bp) return 0;
  return (bp->width_feet + bp->length_feet) / 2;
}
