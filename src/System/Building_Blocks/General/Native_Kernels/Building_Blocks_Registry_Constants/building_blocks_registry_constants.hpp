// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "building_blocks_registry_constants.h"

namespace poodleride::building_blocks::blocksregistrykernel {

struct EvaluationResult {
    double volume_ft3{0.0};
    double surface_area_ft2{0.0};
    bool dimensions_valid{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_GEN_GLASS_UNIT_FT;
    static constexpr double kConstTwo = PRA_BB_GEN_BRASS_BAR_H_FT;
    static constexpr double kConstThree = PRA_BB_GEN_MARBLE_TILE_FT;

    static EvaluationResult evaluate(double width_ft, double height_ft, double depth_ft) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::blocksregistrykernel
