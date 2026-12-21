/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <stdint.h>

uint32_t pra_visuals_pixel_count(int32_t width_px, int32_t height_px) {
  if (width_px <= 0 || height_px <= 0) return 0u;
  return (uint32_t)width_px * (uint32_t)height_px;
}
