// SPDX-License-Identifier: GPL-3.0-or-later
#include "rasta_manor_lobby_elevator_dynamics.hpp"

namespace poodleride::building_blocks::lobbyelevator {

EvaluationResult Kernel::evaluate(double target_floor, double current_y_ft, double door_gap_px) noexcept {
    const PraBbElvState raw = ::pra_bb_elv_eval(target_floor, current_y_ft, door_gap_px);
    return EvaluationResult{
        raw.hoist_velocity_fps,
        raw.beep_freq_hz,
        raw.doors_interlocked,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_elv_verify_invariants();
}

} // namespace poodleride::building_blocks::lobbyelevator
