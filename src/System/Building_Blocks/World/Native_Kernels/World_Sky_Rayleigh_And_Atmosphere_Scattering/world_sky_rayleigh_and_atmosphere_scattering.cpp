// SPDX-License-Identifier: GPL-3.0-or-later
#include "world_sky_rayleigh_and_atmosphere_scattering.hpp"

namespace poodleride::building_blocks::worldskykernel {

EvaluationResult Kernel::evaluate(double altitude_m, double wavelength_nm, double sun_elev_deg) noexcept {
    const PraBbWldSkyState raw = ::pra_bb_wld_sky_eval(altitude_m, wavelength_nm, sun_elev_deg);
    return EvaluationResult{
        raw.pressure_ratio,
        raw.rel_rayleigh_scatter,
        raw.daylight_sky_valid,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_wld_sky_verify_invariants();
}

} // namespace poodleride::building_blocks::worldskykernel
