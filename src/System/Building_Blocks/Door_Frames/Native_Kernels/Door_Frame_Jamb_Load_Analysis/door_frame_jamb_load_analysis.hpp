// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "door_frame_jamb_load_analysis.h"

namespace poodleride::building_blocks::doorframejamb {

struct EvaluationResult {
    double midspan_deflection_mm{0.0};
    double jamb_bearing_kpa{0.0};
    bool deflection_safe{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_DFR_FRAME_W_FT;
    static constexpr double kConstTwo = PRA_BB_DFR_OPEN_H_FT;
    static constexpr double kConstThree = PRA_BB_DFR_ALLOW_DEF_RATIO;

    static EvaluationResult evaluate(double opening_width_ft, double header_load_kn, double jamb_modulus_gpa) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::doorframejamb
