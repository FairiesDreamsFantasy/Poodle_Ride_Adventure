// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "ceiling_thermal_plenum_ventilation.h"

namespace poodleride::building_blocks::ceilingplenumkernel {

struct EvaluationResult {
    double air_changes_hr{0.0};
    double temp_rise_c{0.0};
    bool plenum_cooled_ok{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_CLG_MIN_ACH;
    static constexpr double kConstTwo = PRA_BB_CLG_SPEC_HEAT;
    static constexpr double kConstThree = PRA_BB_CLG_AIR_RHO;

    static EvaluationResult evaluate(double volume_m3, double flow_m3_per_hr, double solar_gain_kw) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::ceilingplenumkernel
