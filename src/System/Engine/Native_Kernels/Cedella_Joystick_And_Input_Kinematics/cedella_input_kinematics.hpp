/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file cedella_input_kinematics.hpp
 * @brief C++20 Cedella emulated joystick & dual-mode input controller.
 */

#ifndef PRA_ENGINE_CEDELLA_INPUT_KINEMATICS_HPP
#define PRA_ENGINE_CEDELLA_INPUT_KINEMATICS_HPP

#include <cstdint>
#include <string_view>
#include "cedella_input_kinematics.h"

namespace pra::engine::input {

enum class InputContext : std::int32_t {
    Gameplay    = PRA_INPUT_CTX_GAMEPLAY,
    StorybookUi = PRA_INPUT_CTX_STORYBOOK_UI,
    InventoryUi = PRA_INPUT_CTX_INVENTORY_UI,
    ModalUi     = PRA_INPUT_CTX_MODAL_UI
};

class CedellaInputController {
public:
    explicit CedellaInputController(double initial_heading_deg = 0.0) noexcept;

    void set_hardware_presence(bool keyboard_connected, bool gamepad_connected) noexcept;
    void set_context(InputContext ctx) noexcept;

    PraCedellaStepResult update(const PraCedellaInput &input,
                                double speed_fps,
                                double discrete_step_ft,
                                double dt_sec) noexcept;

    double heading_deg() const noexcept { return state_.heading_deg; }
    bool touch_deck_visible() const noexcept { return state_.touch_deck_visible != 0; }
    std::string_view compass_label() const noexcept;

private:
    PraCedellaState state_{};
};

} // namespace pra::engine::input

#endif /* PRA_ENGINE_CEDELLA_INPUT_KINEMATICS_HPP */
