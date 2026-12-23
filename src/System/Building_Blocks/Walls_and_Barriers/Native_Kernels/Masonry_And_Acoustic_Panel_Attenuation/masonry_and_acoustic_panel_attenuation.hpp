// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "masonry_and_acoustic_panel_attenuation.h"

namespace poodleride::building_blocks::wallacousticattenuation {

struct EvaluationResult {
    double stl_db{0.0};
    double echo_reduction_db{0.0};
    bool barrier_effective{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_WAL_MASS_COEFF;
    static constexpr double kConstTwo = PRA_BB_WAL_REF_OFFSET;
    static constexpr double kConstThree = PRA_BB_WAL_FOAM_BONUS_DB;

    static EvaluationResult evaluate(double surface_mass_kg_m2, double freq_hz, double foam_depth_ft) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::wallacousticattenuation
