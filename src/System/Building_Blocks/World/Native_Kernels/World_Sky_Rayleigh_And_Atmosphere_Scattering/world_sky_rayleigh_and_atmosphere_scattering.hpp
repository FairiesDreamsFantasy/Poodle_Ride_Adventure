// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "world_sky_rayleigh_and_atmosphere_scattering.h"

namespace poodleride::building_blocks::worldskykernel {

struct EvaluationResult {
    double pressure_ratio{0.0};
    double rel_rayleigh_scatter{0.0};
    bool daylight_sky_valid{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_WLD_SCALE_H_M;
    static constexpr double kConstTwo = PRA_BB_WLD_BLUE_NM;
    static constexpr double kConstThree = PRA_BB_WLD_RED_NM;

    static EvaluationResult evaluate(double altitude_m, double wavelength_nm, double sun_elev_deg) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::worldskykernel
