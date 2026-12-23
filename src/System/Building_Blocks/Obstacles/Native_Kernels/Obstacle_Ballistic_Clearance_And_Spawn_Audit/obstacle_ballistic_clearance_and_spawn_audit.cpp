// SPDX-License-Identifier: GPL-3.0-or-later
#include "obstacle_ballistic_clearance_and_spawn_audit.hpp"

namespace poodleride::building_blocks::obstacleclearkernel {

EvaluationResult Kernel::evaluate(double player_dist_ft, double obstacle_dist_ft, double is_jumping_01) noexcept {
    const PraBbObsClrState raw = ::pra_bb_obs_clr_eval(player_dist_ft, obstacle_dist_ft, is_jumping_01);
    return EvaluationResult{
        raw.dist_delta_ft,
        raw.clearance_margin_ft,
        raw.path_collision_free,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_obs_clr_verify_invariants();
}

} // namespace poodleride::building_blocks::obstacleclearkernel
