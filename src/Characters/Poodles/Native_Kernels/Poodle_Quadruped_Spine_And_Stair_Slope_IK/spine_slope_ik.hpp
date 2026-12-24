/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_SPINE_SLOPE_IK_HPP
#define PRA_PDL_SPINE_SLOPE_IK_HPP

#include "spine_slope_ik.h"
#include <array>

namespace pra::poodles::kinematics {

class QuadrupedSpineSolver final {
public:
    explicit QuadrupedSpineSolver(double nominal_leg_len_m = 0.42) noexcept;

    [[nodiscard]] PraPdlSpinePose Solve(const PraPdlTerrainSample &sample) const noexcept;
    [[nodiscard]] std::array<double, 9> SampleSpineProfile(const PraPdlSpinePose &pose) const noexcept;
    [[nodiscard]] static bool IsOnSkyRamp(double x_offset_ft) noexcept;

private:
    double nominal_leg_len_m_;
};

} // namespace pra::poodles::kinematics

#endif /* PRA_PDL_SPINE_SLOPE_IK_HPP */
