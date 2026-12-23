// SPDX-License-Identifier: GPL-3.0-or-later
#include "world_weather_precipitation_fog_and_wind.hpp"

namespace poodleride::building_blocks::worldweatherkernel {

EvaluationResult Kernel::evaluate(double drop_diam_mm, double extinction_km_inv, double wind_mph) noexcept {
    const PraBbWldWthState raw = ::pra_bb_wld_wth_eval(drop_diam_mm, extinction_km_inv, wind_mph);
    return EvaluationResult{
        raw.rain_speed_mps,
        raw.visibility_km,
        raw.storm_advisory,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_wld_wth_verify_invariants();
}

} // namespace poodleride::building_blocks::worldweatherkernel
