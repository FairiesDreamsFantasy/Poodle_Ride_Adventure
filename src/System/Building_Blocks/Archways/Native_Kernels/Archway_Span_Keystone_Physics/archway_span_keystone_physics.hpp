// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "archway_span_keystone_physics.h"

namespace poodleride::building_blocks::archwaykeystone {

struct EvaluationResult {
    double thrust_kn{0.0};
    double keystone_compressive_mpa{0.0};
    bool clear_opening_ok{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_ARCH_STD_SPAN_FT;
    static constexpr double kConstTwo = PRA_BB_ARCH_KEYSTONE_MU;
    static constexpr double kConstThree = PRA_BB_ARCH_MIN_SAFETY;

    static EvaluationResult evaluate(double span_ft, double rise_ft, double crown_load_kn) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::archwaykeystone
