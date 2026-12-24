// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "world_climate_and_circadian_night_radiation.h"

namespace poodleride::building_blocks::worldclimatekernel {

struct EvaluationResult {
    double direct_irradiance_wm2{0.0};
    double blue_light_scale_01{0.0};
    bool night_wellness_active{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_WLD_SOLAR_CONST;
    static constexpr double kConstTwo = PRA_BB_WLD_NIGHT_START_H;
    static constexpr double kConstThree = PRA_BB_WLD_NIGHT_END_H;

    static EvaluationResult evaluate(double hour_0_24, double cloud_cover_01, double air_mass) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::worldclimatekernel
