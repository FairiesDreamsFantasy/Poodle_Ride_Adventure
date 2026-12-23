/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "cedella_joystick.hpp"

namespace pra::poodles::input {

CedellaJoystickController::CedellaJoystickController(double x, double y, double heading_deg) noexcept {
    state_.pos_x = x;
    state_.pos_y = y;
    state_.heading_deg = pra_pdl_cedella_wrap_deg(heading_deg);
    state_.last_announced_octant = pra_pdl_cedella_octant_of(state_.heading_deg);
}

PraPdlCedellaStepResult CedellaJoystickController::StepNumpad(uint8_t mask, double speed_ups, double dt_s) noexcept {
    return pra_pdl_cedella_step_numpad(&state_, mask, speed_ups, dt_s);
}

PraPdlCedellaStepResult CedellaJoystickController::StepArrow(int32_t turn_steps_45, int32_t move_sign, double grid_unit) noexcept {
    return pra_pdl_cedella_step_discrete_arrow(&state_, turn_steps_45, move_sign, grid_unit);
}

} // namespace pra::poodles::input
