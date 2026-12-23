// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "ceiling_joist_dead_load_statics.h"

namespace poodleride::building_blocks::ceilingjoistkernel {

struct EvaluationResult {
    double midspan_moment_knm{0.0};
    double anchor_safety_ratio{0.0};
    bool joist_structurally_ok{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_CLG_JOIST_SPA_FT;
    static constexpr double kConstTwo = PRA_BB_CLG_MAX_ANCHOR_KG;
    static constexpr double kConstThree = PRA_BB_CLG_DEF_LIMIT;

    static EvaluationResult evaluate(double joist_span_ft, double dead_load_kpa, double chandelier_kg) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::ceilingjoistkernel
