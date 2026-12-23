// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "cellar_and_crafted_portal_seal_physics.h"

namespace poodleride::building_blocks::cellardoorkernel {

struct EvaluationResult {
    double air_leak_cfm{0.0};
    double acoustic_seal_db{0.0};
    bool cellar_portal_sealed{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_DOR_CELLAR_Y;
    static constexpr double kConstTwo = PRA_BB_DOR_CELLAR_H_FT;
    static constexpr double kConstThree = PRA_BB_DOR_CELLAR_W_FT;

    static EvaluationResult evaluate(double gasket_comp_01, double pressure_diff_pa, double latch_engage_01) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::cellardoorkernel
