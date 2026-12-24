/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file cedella_input_kinematics.cpp
 * @brief C++20 implementation wrapping the Cedella joystick & input engine.
 */

#include "cedella_input_kinematics.hpp"

namespace pra::engine::input {

CedellaInputController::CedellaInputController(double initial_heading_deg) noexcept {
    pra_cedella_init(&state_, initial_heading_deg);
}

void CedellaInputController::set_hardware_presence(bool keyboard_connected, bool gamepad_connected) noexcept {
    pra_cedella_set_hardware_presence(&state_, keyboard_connected ? 1 : 0, gamepad_connected ? 1 : 0);
}

void CedellaInputController::set_context(InputContext ctx) noexcept {
    pra_cedella_set_context(&state_, static_cast<std::int32_t>(ctx));
}

PraCedellaStepResult CedellaInputController::update(const PraCedellaInput &input,
                                                    double speed_fps,
                                                    double discrete_step_ft,
                                                    double dt_sec) noexcept {
    PraCedellaStepResult res{};
    pra_cedella_step(&state_, &input, speed_fps, discrete_step_ft, dt_sec, &res);
    return res;
}

std::string_view CedellaInputController::compass_label() const noexcept {
    return pra_cedella_sector_name(pra_cedella_sector_from_deg(state_.heading_deg));
}

} // namespace pra::engine::input
