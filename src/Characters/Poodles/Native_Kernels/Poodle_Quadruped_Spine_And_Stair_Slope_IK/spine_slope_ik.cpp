/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "spine_slope_ik.hpp"

#include <cstddef>

namespace pra::poodles::kinematics {

QuadrupedSpineSolver::QuadrupedSpineSolver(double nominal_leg_len_m) noexcept
    : nominal_leg_len_m_(nominal_leg_len_m) {}

PraPdlSpinePose QuadrupedSpineSolver::Solve(const PraPdlTerrainSample &sample) const noexcept {
    return pra_pdl_spine_solve_pose(&sample, nominal_leg_len_m_);
}

std::array<double, 9> QuadrupedSpineSolver::SampleSpineProfile(const PraPdlSpinePose &pose) const noexcept {
    std::array<double, 9> curve{};
    for (std::size_t i = 0; i < curve.size(); ++i) {
        curve[i] = pra_pdl_spine_eval_bezier_y(&pose, static_cast<double>(i) / 8.0);
    }
    return curve;
}

bool QuadrupedSpineSolver::IsOnSkyRamp(double x_offset_ft) noexcept {
    return pra_pdl_spine_is_inside_sky_ramp(x_offset_ft);
}

} // namespace pra::poodles::kinematics
