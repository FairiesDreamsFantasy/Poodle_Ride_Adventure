// SPDX-License-Identifier: GPL-3.0-or-later
#include "tea_room_corridor_exclusion_field.hpp"

namespace poodleride::building_blocks::tearoomexclusionkernel {

EvaluationResult Kernel::evaluate(double table_y_ft, double table_radius_ft, double door_width_ft) noexcept {
    const PraBbObsTeaState raw = ::pra_bb_obs_tea_eval(table_y_ft, table_radius_ft, door_width_ft);
    return EvaluationResult{
        raw.corridor_margin_ft,
        raw.door_margin_ft,
        raw.tearoom_passable,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_obs_tea_verify_invariants();
}

} // namespace poodleride::building_blocks::tearoomexclusionkernel
