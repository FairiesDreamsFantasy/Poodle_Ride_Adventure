/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <stdint.h>

int32_t pra_components_matrix_size(int32_t submodules, int32_t sectors) {
  return submodules * sectors;
}
