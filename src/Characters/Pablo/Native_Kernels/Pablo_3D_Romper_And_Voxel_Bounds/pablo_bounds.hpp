/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PAB_VOXEL_BOUNDS_HPP
#define PRA_PAB_VOXEL_BOUNDS_HPP

#include "pablo_bounds.h"

namespace pra::characters::pablo {

class PabloVoxelBoundsEngine final {
public:
    static constexpr double kBodyHeightFt = PRA_PAB_BODY_HEIGHT_FT;
    static constexpr double kCrownTopUnscaledFt = PRA_PAB_HAT_CENTER_Y_FT + PRA_PAB_HAT_HEIGHT_FT * 0.5;

    static PraPabBoundsReport computeBounds(double uniformScale, double lintelHeightFt) noexcept;

    static bool verifyConstants() noexcept;
};

} // namespace pra::characters::pablo

#endif // PRA_PAB_VOXEL_BOUNDS_HPP
