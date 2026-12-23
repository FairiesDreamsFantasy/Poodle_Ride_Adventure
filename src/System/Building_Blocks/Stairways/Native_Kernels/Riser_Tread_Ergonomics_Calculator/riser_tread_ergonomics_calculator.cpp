// SPDX-License-Identifier: GPL-3.0-or-later
#include "riser_tread_ergonomics_calculator.hpp"

namespace poodleride::building_blocks::stairwayergonomics {

EvaluationResult Kernel::evaluate(double riser_in, double tread_in, double stair_width_ft) noexcept {
    const PraBbStrState raw = ::pra_bb_str_eval(riser_in, tread_in, stair_width_ft);
    return EvaluationResult{
        raw.blondel_sum_in,
        raw.pitch_deg,
        raw.ergonomic_compliant,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_str_verify_invariants();
}

} // namespace poodleride::building_blocks::stairwayergonomics
