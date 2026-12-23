// SPDX-License-Identifier: GPL-3.0-or-later
#include "rasta_manor_cellar_and_tearoom_doorways.hpp"

namespace poodleride::building_blocks::manordoorways {

EvaluationResult Kernel::evaluate(double player_x_ft, double player_y_ft, double threshold_w_ft) noexcept {
    const PraBbDwyState raw = ::pra_bb_dwy_eval(player_x_ft, player_y_ft, threshold_w_ft);
    return EvaluationResult{
        raw.cellar_portal_dist_ft,
        raw.passage_clearance_ft,
        raw.portal_passable,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_dwy_verify_invariants();
}

} // namespace poodleride::building_blocks::manordoorways
