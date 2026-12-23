/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Unified Input Arbiter Engine (C++20 Implementation)
 */

#include "input_arbiter_engine.hpp"

#include <algorithm>
#include <cmath>

namespace pra::input::engine {

InputArbiterEngine::InputArbiterEngine(bool touchCapable) noexcept
    : touchCapable_(touchCapable),
      touchDeckVisible_(touchCapable),
      activeModality_(touchCapable ? Modality::Touchscreen : Modality::Keyboard) {}

bool InputArbiterEngine::isMovementSlot(std::uint16_t slot) noexcept {
    return slot <= 5u;
}

float InputArbiterEngine::clampUnit(float v, float lo, float hi) noexcept {
    return std::clamp(v, lo, hi);
}

void InputArbiterEngine::setHardwarePresence(
    bool keyboardConnected,
    bool gamepadConnected,
    double nowMs
) noexcept {
    const bool hadHardware = keyboardConnected_ || gamepadConnected_;
    const bool hasHardware = keyboardConnected || gamepadConnected;

    keyboardConnected_ = keyboardConnected;
    gamepadConnected_ = gamepadConnected;

    if (hasHardware) {
        touchDeckVisible_ = false;
        lastHardwareMs_ = nowMs;
        const Modality next = gamepadConnected ? Modality::Gamepad : Modality::Keyboard;
        if (activeModality_ != next) {
            activeModality_ = next;
            ++modalityTransitions_;
        }
    } else if (hadHardware && touchCapable_) {
        touchDeckVisible_ = true;
        if (activeModality_ != Modality::Touchscreen) {
            activeModality_ = Modality::Touchscreen;
            ++modalityTransitions_;
        }
    }
}

void InputArbiterEngine::setUiContext(UiContext context) noexcept {
    uiContext_ = context;
    if (context != UiContext::Gameplay) {
        for (std::uint16_t slot = 0; slot < 6u; ++slot) {
            currHeldMask_ &= ~(1u << slot);
            analog_[slot] = 0.0f;
        }
        axisX_ = 0.0f;
        axisY_ = 0.0f;
    }
}

void InputArbiterEngine::setTouchDeckExpanded(bool expanded) noexcept {
    touchDeckExpanded_ = expanded;
}

bool InputArbiterEngine::isTouchDeckExpanded() const noexcept {
    return touchDeckExpanded_;
}

bool InputArbiterEngine::shouldRenderTouchControls(double nowMs) const noexcept {
    if (!touchCapable_) {
        return false;
    }
    if (keyboardConnected_ || gamepadConnected_) {
        return false;
    }
    if ((nowMs - lastHardwareMs_) < kHardwarePriorityWindowMs) {
        return false;
    }
    return touchDeckVisible_;
}

bool InputArbiterEngine::enqueue(const RawInputPacket& packet) noexcept {
    if ((head_ - tail_) >= static_cast<std::uint32_t>(kRingCapacity)) {
        ++dropped_;
        return false;
    }
    ring_[head_ & (static_cast<std::uint32_t>(kRingCapacity) - 1u)] = packet;
    ++head_;
    return true;
}

void InputArbiterEngine::applyPacket(const RawInputPacket& packet, double nowMs) noexcept {
    if (packet.modality == Modality::Keyboard || packet.modality == Modality::Gamepad) {
        lastHardwareMs_ = nowMs;
        touchDeckVisible_ = false;
        if (activeModality_ != packet.modality) {
            activeModality_ = packet.modality;
            ++modalityTransitions_;
        }
    } else if (packet.modality == Modality::Touchscreen) {
        lastTouchMs_ = nowMs;
        if (!keyboardConnected_ && !gamepadConnected_ &&
            (nowMs - lastHardwareMs_) >= kHardwarePriorityWindowMs) {
            touchDeckVisible_ = true;
            if (activeModality_ != Modality::Touchscreen) {
                activeModality_ = Modality::Touchscreen;
                ++modalityTransitions_;
            }
        }
    }

    const bool uiLocksMove = (uiContext_ != UiContext::Gameplay);
    if (packet.actionSlot < kActionSlots) {
        if (!(uiLocksMove && isMovementSlot(packet.actionSlot))) {
            const std::uint32_t bit = 1u << packet.actionSlot;
            if (packet.pressed) {
                currHeldMask_ |= bit;
                analog_[packet.actionSlot] = clampUnit(packet.analog > 0.0f ? packet.analog : 1.0f, 0.0f, 1.0f);
            } else {
                currHeldMask_ &= ~bit;
                analog_[packet.actionSlot] = 0.0f;
            }
        }
    }

    if (!uiLocksMove) {
        axisX_ = clampUnit(packet.vectorX, -1.0f, 1.0f);
        axisY_ = clampUnit(packet.vectorY, -1.0f, 1.0f);
    }
}

ResolvedInputSnapshot InputArbiterEngine::advance(double deltaMs, double nowMs) noexcept {
    while (tail_ != head_) {
        const RawInputPacket& pkt = ring_[tail_ & (static_cast<std::uint32_t>(kRingCapacity) - 1u)];
        applyPacket(pkt, nowMs);
        ++tail_;
    }

    const double clampedDt = std::clamp(deltaMs, 0.0, 200.0);
    accumulatorMs_ += clampedDt;
    std::uint32_t steps = 0;
    while (accumulatorMs_ >= kFixedTimestepMs && steps < 8u) {
        accumulatorMs_ -= kFixedTimestepMs;
        ++tick_;
        ++steps;
    }

    ResolvedInputSnapshot snap{};
    snap.heldMask = currHeldMask_;
    snap.justPressedMask = currHeldMask_ & (~prevHeldMask_);
    snap.justReleasedMask = (~currHeldMask_) & prevHeldMask_;
    snap.analogValues = analog_;
    snap.touchDeckVisible = shouldRenderTouchControls(nowMs);
    snap.movementLockedByUi = (uiContext_ != UiContext::Gameplay);
    snap.activeModality = activeModality_;
    snap.simulationTick = tick_;

    if (!snap.movementLockedByUi) {
        const float forward = analog_[0] - analog_[1];
        const float strafe = analog_[5] - analog_[4];
        float vx = strafe + axisX_;
        float vy = forward + axisY_;
        const float mag = std::hypot(vx, vy);
        if (mag > 1.0f) {
            vx /= mag;
            vy /= mag;
        }
        snap.moveX = vx;
        snap.moveY = vy;
        snap.turnNorm = clampUnit(analog_[3] - analog_[2], -1.0f, 1.0f);
    }

    prevHeldMask_ = currHeldMask_;
    return snap;
}

std::uint32_t InputArbiterEngine::droppedPackets() const noexcept {
    return dropped_;
}

std::uint32_t InputArbiterEngine::modalityTransitions() const noexcept {
    return modalityTransitions_;
}

Modality InputArbiterEngine::activeModality() const noexcept {
    return activeModality_;
}

} // namespace pra::input::engine
