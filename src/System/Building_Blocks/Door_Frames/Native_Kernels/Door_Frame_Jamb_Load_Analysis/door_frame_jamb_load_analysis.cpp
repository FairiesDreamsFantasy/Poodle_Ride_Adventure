// SPDX-License-Identifier: GPL-3.0-or-later
#include "door_frame_jamb_load_analysis.hpp"

namespace poodleride::building_blocks::doorframejamb {

EvaluationResult Kernel::evaluate(double opening_width_ft, double header_load_kn, double jamb_modulus_gpa) noexcept {
    const PraBbDfrState raw = ::pra_bb_dfr_eval(opening_width_ft, header_load_kn, jamb_modulus_gpa);
    return EvaluationResult{
        raw.midspan_deflection_mm,
        raw.jamb_bearing_kpa,
        raw.deflection_safe,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_dfr_verify_invariants();
}

} // namespace poodleride::building_blocks::doorframejamb
