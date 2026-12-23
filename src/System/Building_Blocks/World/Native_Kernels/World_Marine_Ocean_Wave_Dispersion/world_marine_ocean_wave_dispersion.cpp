// SPDX-License-Identifier: GPL-3.0-or-later
#include "world_marine_ocean_wave_dispersion.hpp"

namespace poodleride::building_blocks::worldmarinekernel {

EvaluationResult Kernel::evaluate(double wavelength_m, double water_depth_m, double wave_height_m) noexcept {
    const PraBbWldOcnState raw = ::pra_bb_wld_ocn_eval(wavelength_m, water_depth_m, wave_height_m);
    return EvaluationResult{
        raw.phase_speed_mps,
        raw.bottom_pressure_kpa,
        raw.deep_water_regime,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_wld_ocn_verify_invariants();
}

} // namespace poodleride::building_blocks::worldmarinekernel
