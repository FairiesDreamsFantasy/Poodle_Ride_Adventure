// SPDX-License-Identifier: GPL-3.0-or-later
#include "ceiling_thermal_plenum_ventilation.hpp"

namespace poodleride::building_blocks::ceilingplenumkernel {

EvaluationResult Kernel::evaluate(double volume_m3, double flow_m3_per_hr, double solar_gain_kw) noexcept {
    const PraBbClgPlnState raw = ::pra_bb_clg_pln_eval(volume_m3, flow_m3_per_hr, solar_gain_kw);
    return EvaluationResult{
        raw.air_changes_hr,
        raw.temp_rise_c,
        raw.plenum_cooled_ok,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_clg_pln_verify_invariants();
}

} // namespace poodleride::building_blocks::ceilingplenumkernel
