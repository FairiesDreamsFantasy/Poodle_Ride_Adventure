// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "scientific_numpy_scipy_bridge.h"

namespace poodleride::building_blocks::pyscipybridgekernel {

struct EvaluationResult {
    double det_value{0.0};
    double frobenius_norm{0.0};
    bool spd_invertible{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_PYB_TOL;
    static constexpr double kConstTwo = PRA_BB_PYB_COND_MAX;
    static constexpr double kConstThree = PRA_BB_PYB_RELAX;

    static EvaluationResult evaluate(double k11, double k12, double k22) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::pyscipybridgekernel
