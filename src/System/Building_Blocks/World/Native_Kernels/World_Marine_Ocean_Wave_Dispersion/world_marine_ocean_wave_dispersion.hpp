// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "world_marine_ocean_wave_dispersion.h"

namespace poodleride::building_blocks::worldmarinekernel {

struct EvaluationResult {
    double phase_speed_mps{0.0};
    double bottom_pressure_kpa{0.0};
    bool deep_water_regime{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_WLD_SEAWATER_RHO;
    static constexpr double kConstTwo = PRA_BB_WLD_G;
    static constexpr double kConstThree = PRA_BB_WLD_ATM_KPA;

    static EvaluationResult evaluate(double wavelength_m, double water_depth_m, double wave_height_m) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::worldmarinekernel
