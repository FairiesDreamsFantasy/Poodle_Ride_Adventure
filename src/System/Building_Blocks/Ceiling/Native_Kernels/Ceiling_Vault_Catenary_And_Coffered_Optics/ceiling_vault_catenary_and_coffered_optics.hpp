// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "ceiling_vault_catenary_and_coffered_optics.h"

namespace poodleride::building_blocks::ceilingvaultkernel {

struct EvaluationResult {
    double catenary_z_ft{0.0};
    double aspect_lux_factor{0.0};
    bool vault_clearance_ok{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_CLG_BASE_H_FT;
    static constexpr double kConstTwo = PRA_BB_CLG_VAULT_RISE_FT;
    static constexpr double kConstThree = PRA_BB_CLG_COFFER_GRID;

    static EvaluationResult evaluate(double norm_x_01, double vault_rise_ft, double panel_depth_ft) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::ceilingvaultkernel
