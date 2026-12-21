/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <stdint.h>

int32_t pra_smart_world_edge_sum(int32_t sector_nodes, int32_t portals) {
  return (sector_nodes + portals) * 2;
}
