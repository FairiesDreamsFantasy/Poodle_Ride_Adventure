// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "walkway_cantilever_and_underside_statics.h"

namespace poodleride::building_blocks::perimeterwalkwaystatics {

struct EvaluationResult {
    double root_moment_knm{0.0};
    double tip_deflection_mm{0.0};
    bool walkway_safe{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_PWK_GUARD_MIN_FT;
    static constexpr double kConstTwo = PRA_BB_PWK_LIVE_LOAD_KPA;
    static constexpr double kConstThree = PRA_BB_PWK_SAFE_FACTOR;

    static EvaluationResult evaluate(double cantilever_ft, double slab_thick_ft, double rider_load_kg) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::perimeterwalkwaystatics
