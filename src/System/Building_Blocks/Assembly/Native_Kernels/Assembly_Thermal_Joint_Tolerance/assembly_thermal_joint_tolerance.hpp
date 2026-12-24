// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "assembly_thermal_joint_tolerance.h"

namespace poodleride::building_blocks::thermaljointkernel {

struct EvaluationResult {
    double thermal_strain_mm{0.0};
    double gap_margin_ratio{0.0};
    bool joint_within_tolerance{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_ASMT_ALPHA_MORTAR;
    static constexpr double kConstTwo = PRA_BB_ASMT_MAX_GAP_IN;
    static constexpr double kConstThree = PRA_BB_ASMT_SPAN_FT;

    static EvaluationResult evaluate(double span_ft, double delta_temp_f, double joint_spacing_ft) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::thermaljointkernel
