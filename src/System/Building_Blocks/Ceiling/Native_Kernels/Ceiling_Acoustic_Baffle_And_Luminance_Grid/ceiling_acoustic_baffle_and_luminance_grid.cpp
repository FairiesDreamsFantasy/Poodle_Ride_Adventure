// SPDX-License-Identifier: GPL-3.0-or-later
#include "ceiling_acoustic_baffle_and_luminance_grid.hpp"

namespace poodleride::building_blocks::ceilingbafflekernel {

EvaluationResult Kernel::evaluate(double room_area_ft2, double baffle_coverage_01, double time_sec) noexcept {
    const PraBbClgBafState raw = ::pra_bb_clg_baf_eval(room_area_ft2, baffle_coverage_01, time_sec);
    return EvaluationResult{
        raw.effective_sabins,
        raw.medallion_pulse_01,
        raw.acoustic_damped_ok,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_clg_baf_verify_invariants();
}

} // namespace poodleride::building_blocks::ceilingbafflekernel
