// SPDX-License-Identifier: GPL-3.0-or-later
#include "world_climate_and_circadian_night_radiation.hpp"

namespace poodleride::building_blocks::worldclimatekernel {

EvaluationResult Kernel::evaluate(double hour_0_24, double cloud_cover_01, double air_mass) noexcept {
    const PraBbWldClmState raw = ::pra_bb_wld_clm_eval(hour_0_24, cloud_cover_01, air_mass);
    return EvaluationResult{
        raw.direct_irradiance_wm2,
        raw.blue_light_scale_01,
        raw.night_wellness_active,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_wld_clm_verify_invariants();
}

} // namespace poodleride::building_blocks::worldclimatekernel
