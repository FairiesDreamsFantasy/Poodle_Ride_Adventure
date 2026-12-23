// SPDX-License-Identifier: GPL-3.0-or-later
#include "sliding_pocket_door_track_dynamics.hpp"

namespace poodleride::building_blocks::slidingdoorkernel {

EvaluationResult Kernel::evaluate(double door_mass_kg, double drive_force_n, double track_pos_01) noexcept {
    const PraBbDorSldState raw = ::pra_bb_dor_sld_eval(door_mass_kg, drive_force_n, track_pos_01);
    return EvaluationResult{
        raw.net_accel_mps2,
        raw.stop_energy_j,
        raw.track_motion_safe,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_dor_sld_verify_invariants();
}

} // namespace poodleride::building_blocks::slidingdoorkernel
