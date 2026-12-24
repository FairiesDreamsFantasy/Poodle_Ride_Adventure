/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_CEDELLA_JOYSTICK_HPP
#define PRA_PDL_CEDELLA_JOYSTICK_HPP

#include "cedella_joystick.h"

namespace pra::poodles::input {

class CedellaJoystickController final {
public:
    explicit CedellaJoystickController(double x = 0.0, double y = 0.0, double heading_deg = 0.0) noexcept;

    [[nodiscard]] PraPdlCedellaStepResult StepNumpad(uint8_t mask, double speed_ups, double dt_s) noexcept;
    [[nodiscard]] PraPdlCedellaStepResult StepArrow(int32_t turn_steps_45, int32_t move_sign, double grid_unit) noexcept;
    [[nodiscard]] const PraPdlCedellaState &State() const noexcept { return state_; }

private:
    PraPdlCedellaState state_{};
};

} // namespace pra::poodles::input

#endif /* PRA_PDL_CEDELLA_JOYSTICK_HPP */
