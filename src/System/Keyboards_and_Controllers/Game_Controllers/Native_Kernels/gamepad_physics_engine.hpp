/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Gamepad Physics Engine (C++20 Header)
 */

#ifndef PRA_GAMEPAD_PHYSICS_ENGINE_HPP
#define PRA_GAMEPAD_PHYSICS_ENGINE_HPP

#include <cstdint>

namespace pra::input::gamepad {

enum class Vendor : std::uint8_t {
    Xbox = 0,
    Nintendo = 1,
    PlayStation = 2,
    GenericHid = 3
};

enum class ButtonARole : std::uint8_t {
    Idle = 0,
    Jump = 1,
    Interact = 2,
    UiConfirm = 3
};

struct StickCurveConfig {
    float innerDeadzone{0.14f};
    float outerSaturation{0.94f};
    float cubicBlend{0.45f};
};

struct ShapedStick {
    float x{0.0f};
    float y{0.0f};
    float magnitude{0.0f};
    float angleRad{0.0f};
};

struct HapticPulse {
    float lowFreq{0.0f};
    float highFreq{0.0f};
    float durationMs{0.0f};
    bool throttled{false};
};

class GamepadPhysicsEngine {
public:
    explicit GamepadPhysicsEngine(Vendor vendor = Vendor::Xbox) noexcept;

    static ShapedStick shapeStick(float rawX, float rawY, const StickCurveConfig& cfg) noexcept;
    static bool extractPrimaryA(Vendor vendor, std::uint32_t rawMask) noexcept;

    bool updateLeftTrigger(float rawValue, float alpha = 0.35f) noexcept;
    bool updateRightTrigger(float rawValue, float alpha = 0.35f) noexcept;

    ButtonARole resolveButtonA(
        std::uint32_t rawMask,
        bool uiModalActive,
        bool interactableInRange,
        bool grounded
    ) noexcept;

    HapticPulse computeHaptics(
        float requestedLow,
        float requestedHigh,
        float requestedDurationMs,
        float dtSec
    ) noexcept;

    [[nodiscard]] Vendor vendor() const noexcept;
    [[nodiscard]] float thermalLoad() const noexcept;

private:
    static bool updateTriggerChannel(bool& engaged, float& filtered, float rawValue, float alpha) noexcept;

    Vendor vendor_{Vendor::Xbox};
    bool leftTrigEngaged_{false};
    float leftTrigFiltered_{0.0f};
    bool rightTrigEngaged_{false};
    float rightTrigFiltered_{0.0f};
    bool prevAPressed_{false};
    float thermalLoad_{0.0f};
};

} // namespace pra::input::gamepad

#endif // PRA_GAMEPAD_PHYSICS_ENGINE_HPP
