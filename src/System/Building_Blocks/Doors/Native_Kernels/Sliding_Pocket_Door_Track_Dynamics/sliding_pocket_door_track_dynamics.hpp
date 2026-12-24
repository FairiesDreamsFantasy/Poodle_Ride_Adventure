// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "sliding_pocket_door_track_dynamics.h"

namespace poodleride::building_blocks::slidingdoorkernel {

struct EvaluationResult {
    double net_accel_mps2{0.0};
    double stop_energy_j{0.0};
    bool track_motion_safe{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_DOR_ROLLER_MU;
    static constexpr double kConstTwo = PRA_BB_DOR_MAX_SPEED_FPS;
    static constexpr double kConstThree = PRA_BB_DOR_GRAVITY;

    static EvaluationResult evaluate(double door_mass_kg, double drive_force_n, double track_pos_01) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::slidingdoorkernel
