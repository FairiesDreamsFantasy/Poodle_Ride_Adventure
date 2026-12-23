// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "world_weather_precipitation_fog_and_wind.h"

namespace poodleride::building_blocks::worldweatherkernel {

struct EvaluationResult {
    double rain_speed_mps{0.0};
    double visibility_km{0.0};
    bool storm_advisory{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_WLD_FOG_COEFF;
    static constexpr double kConstTwo = PRA_BB_WLD_RAIN_DRAG;
    static constexpr double kConstThree = PRA_BB_WLD_AIR_DENSITY;

    static EvaluationResult evaluate(double drop_diam_mm, double extinction_km_inv, double wind_mph) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::worldweatherkernel
