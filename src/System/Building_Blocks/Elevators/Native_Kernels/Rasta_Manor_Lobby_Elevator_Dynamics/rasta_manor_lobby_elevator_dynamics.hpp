// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "rasta_manor_lobby_elevator_dynamics.h"

namespace poodleride::building_blocks::lobbyelevator {

struct EvaluationResult {
    double hoist_velocity_fps{0.0};
    double beep_freq_hz{0.0};
    bool doors_interlocked{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_ELV_CAB_W_FT;
    static constexpr double kConstTwo = PRA_BB_ELV_FLOORS;
    static constexpr double kConstThree = PRA_BB_ELV_HUM_HZ;

    static EvaluationResult evaluate(double target_floor, double current_y_ft, double door_gap_px) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::lobbyelevator
