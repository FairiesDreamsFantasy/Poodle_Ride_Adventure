/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <stdint.h>

uint32_t pra_world_seed_mix(int32_t world_num, int32_t level_num) {
  int32_t w = world_num < 1 ? 1 : world_num;
  int32_t l = level_num < 1 ? 1 : level_num;
  return (uint32_t)((w * 33) ^ l);
}
