/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "pablo_bounds.hpp"

namespace pra::characters::pablo {

PraPabBoundsReport PabloVoxelBoundsEngine::computeBounds(
    double uniformScale,
    double lintelHeightFt
) noexcept {
    return pra_pab_voxel_compute_bounds(uniformScale, lintelHeightFt);
}

bool PabloVoxelBoundsEngine::verifyConstants() noexcept {
    return pra_pab_voxel_verify_constants();
}

} // namespace pra::characters::pablo
