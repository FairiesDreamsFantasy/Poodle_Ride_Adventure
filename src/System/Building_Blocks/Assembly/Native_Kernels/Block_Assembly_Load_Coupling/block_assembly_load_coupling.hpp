// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "block_assembly_load_coupling.h"

namespace poodleride::building_blocks::blockassemblyload {

struct EvaluationResult {
    double axial_stress_kpa{0.0};
    double overturn_safety{0.0};
    bool assembly_stable{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_ASM_BRICK_W_FT;
    static constexpr double kConstTwo = PRA_BB_ASM_MAX_COURSES;
    static constexpr double kConstThree = PRA_BB_ASM_GRAVITY;

    static EvaluationResult evaluate(double course_count, double block_mass_kg, double lateral_wind_kn) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::blockassemblyload
