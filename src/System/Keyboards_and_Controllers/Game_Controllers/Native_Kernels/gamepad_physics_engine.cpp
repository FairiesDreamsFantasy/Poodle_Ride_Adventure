/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Gamepad Physics Engine (C++20 Implementation)
 */

#include "gamepad_physics_engine.hpp"

#include <algorithm>
#include <cmath>

namespace pra::input::gamepad {

namespace {
constexpr float kPressThreshold = 0.45f;
constexpr float kReleaseThreshold = 0.25f;
constexpr float kMaxIntensity = 0.85f;
constexpr float kMaxDurationMs = 450.0f;
} // namespace

GamepadPhysicsEngine::GamepadPhysicsEngine(Vendor vendor) noexcept
    : vendor_(vendor) {}

ShapedStick GamepadPhysicsEngine::shapeStick(
    float rawX,
    float rawY,
    const StickCurveConfig& cfg
) noexcept {
    const float inner = std::clamp(cfg.innerDeadzone, 0.0f, 0.5f);
    const float outer = std::clamp(cfg.outerSaturation, inner + 0.05f, 1.0f);
    const float blend = std::clamp(cfg.cubicBlend, 0.0f, 1.0f);

    const float rx = std::clamp(rawX, -1.0f, 1.0f);
    const float ry = std::clamp(rawY, -1.0f, 1.0f);
    const float mag = std::hypot(rx, ry);

    if (mag <= inner || mag < 1e-6f) {
        return ShapedStick{};
    }

    const float norm = std::clamp((mag - inner) / (outer - inner), 0.0f, 1.0f);
    const float shaped = (1.0f - blend) * norm + blend * (norm * norm * norm);
    const float invMag = 1.0f / mag;

    ShapedStick out{};
    out.x = rx * invMag * shaped;
    out.y = ry * invMag * shaped;
    out.magnitude = shaped;
    out.angleRad = std::atan2(out.y, out.x);
    return out;
}

bool GamepadPhysicsEngine::extractPrimaryA(Vendor vendor, std::uint32_t rawMask) noexcept {
    if (vendor == Vendor::Nintendo) {
        return ((rawMask & (1u << 1)) != 0u) || ((rawMask & (1u << 0)) != 0u);
    }
    return (rawMask & (1u << 0)) != 0u;
}

bool GamepadPhysicsEngine::updateTriggerChannel(
    bool& engaged,
    float& filtered,
    float rawValue,
    float alpha
) noexcept {
    const float clamped = std::clamp(rawValue, 0.0f, 1.0f);
    const float a = std::clamp(alpha, 0.05f, 1.0f);
    filtered += a * (clamped - filtered);

    if (!engaged && filtered >= kPressThreshold) {
        engaged = true;
    } else if (engaged && filtered <= kReleaseThreshold) {
        engaged = false;
    }
    return engaged;
}

bool GamepadPhysicsEngine::updateLeftTrigger(float rawValue, float alpha) noexcept {
    return updateTriggerChannel(leftTrigEngaged_, leftTrigFiltered_, rawValue, alpha);
}

bool GamepadPhysicsEngine::updateRightTrigger(float rawValue, float alpha) noexcept {
    return updateTriggerChannel(rightTrigEngaged_, rightTrigFiltered_, rawValue, alpha);
}

ButtonARole GamepadPhysicsEngine::resolveButtonA(
    std::uint32_t rawMask,
    bool uiModalActive,
    bool interactableInRange,
    bool grounded
) noexcept {
    const bool curr = extractPrimaryA(vendor_, rawMask);
    const bool rising = curr && !prevAPressed_;
    prevAPressed_ = curr;

    if (!rising) {
        return ButtonARole::Idle;
    }
    if (uiModalActive) {
        return ButtonARole::UiConfirm;
    }
    if (interactableInRange) {
        return ButtonARole::Interact;
    }
    if (grounded) {
        return ButtonARole::Jump;
    }
    return ButtonARole::Idle;
}

HapticPulse GamepadPhysicsEngine::computeHaptics(
    float requestedLow,
    float requestedHigh,
    float requestedDurationMs,
    float dtSec
) noexcept {
    const float dt = std::clamp(dtSec, 0.0f, 1.0f);
    thermalLoad_ *= std::exp(-dt / 2.5f);

    float low = std::clamp(requestedLow, 0.0f, kMaxIntensity);
    float high = std::clamp(requestedHigh, 0.0f, kMaxIntensity);
    const float dur = std::clamp(requestedDurationMs, 0.0f, kMaxDurationMs);

    bool throttled = false;
    if (thermalLoad_ > 0.75f) {
        const float scale = std::clamp(1.0f - (thermalLoad_ - 0.75f) * 2.5f, 0.2f, 1.0f);
        low *= scale;
        high *= scale;
        throttled = true;
    }

    const float energy = 0.5f * (low + high) * (dur / 1000.0f);
    thermalLoad_ = std::clamp(thermalLoad_ + energy, 0.0f, 1.2f);

    return HapticPulse{low, high, dur, throttled};
}

Vendor GamepadPhysicsEngine::vendor() const noexcept {
    return vendor_;
}

float GamepadPhysicsEngine::thermalLoad() const noexcept {
    return thermalLoad_;
}

} // namespace pra::input::gamepad
