// SPDX-License-Identifier: GPL-3.0-or-later
#include "course_rock_wheat_hedge_spatial_lattice.hpp"

namespace poodleride::building_blocks::obstaclelatticekernel {

EvaluationResult Kernel::evaluate(double current_dist_ft, double next_obs_dist_ft, double course_len_ft) noexcept {
    const PraBbObsLatState raw = ::pra_bb_obs_lat_eval(current_dist_ft, next_obs_dist_ft, course_len_ft);
    return EvaluationResult{
        raw.dist_to_obs_ft,
        raw.beep_interval_ms,
        raw.in_alert_zone,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_obs_lat_verify_invariants();
}

} // namespace poodleride::building_blocks::obstaclelatticekernel
