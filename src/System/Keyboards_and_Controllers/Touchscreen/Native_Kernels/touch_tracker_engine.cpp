/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Multi-Touch Tracker Engine (C++20 Implementation)
 */

#include "touch_tracker_engine.hpp"

#include <algorithm>
#include <cmath>

namespace pra::input::touchscreen {

TouchTrackerEngine::TouchTrackerEngine(ThumbstickGeometry stick) noexcept
    : stick_(stick) {
    stick_.outerRadiusPx = std::max(16.0f, stick_.outerRadiusPx);
    stick_.innerDeadzonePx = std::clamp(stick_.innerDeadzonePx, 0.0f, stick_.outerRadiusPx - 4.0f);
}

void TouchTrackerEngine::setHardwareConnected(bool connected) noexcept {
    hardwareConnected_ = connected;
    if (connected) {
        slots_.fill(PointerSlot{});
    }
}

void TouchTrackerEngine::setDeckExpanded(bool expanded) noexcept {
    deckExpanded_ = expanded;
}

bool TouchTrackerEngine::isDeckExpanded() const noexcept {
    return deckExpanded_;
}

bool TouchTrackerEngine::addButton(const DeckButton& btn) noexcept {
    if (buttonCount_ >= kMaxButtons) {
        return false;
    }
    buttons_[buttonCount_++] = btn;
    return true;
}

int TouchTrackerEngine::findPointer(std::int32_t pointerId) const noexcept {
    for (std::size_t i = 0; i < kMaxPointers; ++i) {
        if (slots_[i].active && slots_[i].pointerId == pointerId) {
            return static_cast<int>(i);
        }
    }
    return -1;
}

int TouchTrackerEngine::findFreeSlot() const noexcept {
    for (std::size_t i = 0; i < kMaxPointers; ++i) {
        if (!slots_[i].active) {
            return static_cast<int>(i);
        }
    }
    return -1;
}

bool TouchTrackerEngine::hitStick(float x, float y) const noexcept {
    const float dx = x - stick_.centerX;
    const float dy = y - stick_.centerY;
    const float r = stick_.outerRadiusPx * 1.25f;
    return (dx * dx + dy * dy) <= (r * r);
}

bool TouchTrackerEngine::hitRect(float x, float y, const DeckButton& r) noexcept {
    return x >= r.x && x <= (r.x + r.width) && y >= r.y && y <= (r.y + r.height);
}

bool TouchTrackerEngine::onPointerDown(
    std::int32_t pointerId,
    float x,
    float y,
    float radiusPx,
    double tsMs
) noexcept {
    if (hardwareConnected_) {
        return false;
    }
    int idx = findPointer(pointerId);
    if (idx < 0) {
        idx = findFreeSlot();
    }
    if (idx < 0) {
        return false;
    }

    PointerSlot& slot = slots_[static_cast<std::size_t>(idx)];
    slot = PointerSlot{};
    slot.active = true;
    slot.pointerId = pointerId;
    slot.currX = x;
    slot.currY = y;
    slot.lastTsMs = tsMs;
    slot.palmRejected = (radiusPx > kPalmRejectRadiusPx);

    if (slot.palmRejected) {
        return true;
    }
    if (hitStick(x, y)) {
        slot.role = ZoneRole::Thumbstick;
        return true;
    }
    for (std::size_t i = 0; i < buttonCount_; ++i) {
        const DeckButton& btn = buttons_[i];
        if (btn.requiresExpanded && !deckExpanded_) {
            continue;
        }
        if (hitRect(x, y, btn)) {
            slot.role = btn.role;
            slot.actionId = btn.actionId;
            return true;
        }
    }
    return true;
}

bool TouchTrackerEngine::onPointerMove(
    std::int32_t pointerId,
    float x,
    float y,
    float radiusPx,
    double tsMs
) noexcept {
    if (hardwareConnected_) {
        return false;
    }
    const int idx = findPointer(pointerId);
    if (idx < 0) {
        return false;
    }
    PointerSlot& slot = slots_[static_cast<std::size_t>(idx)];
    const double dtMs = tsMs - slot.lastTsMs;
    if (dtMs > 0.5) {
        const float dtSec = static_cast<float>(dtMs / 1000.0);
        const float vx = (x - slot.currX) / dtSec;
        const float vy = (y - slot.currY) / dtSec;
        slot.velX += kVelocityEmaAlpha * (vx - slot.velX);
        slot.velY += kVelocityEmaAlpha * (vy - slot.velY);
    }
    slot.currX = x;
    slot.currY = y;
    slot.lastTsMs = tsMs;
    if (radiusPx > kPalmRejectRadiusPx) {
        slot.palmRejected = true;
    }
    return true;
}

bool TouchTrackerEngine::onPointerUp(std::int32_t pointerId) noexcept {
    const int idx = findPointer(pointerId);
    if (idx < 0) {
        return false;
    }
    slots_[static_cast<std::size_t>(idx)] = PointerSlot{};
    return true;
}

TouchDeckSnapshot TouchTrackerEngine::evaluate() const noexcept {
    TouchDeckSnapshot snap{};
    if (hardwareConnected_) {
        snap.suppressedByHardware = true;
        return snap;
    }

    const float span = std::max(1.0f, stick_.outerRadiusPx - stick_.innerDeadzonePx);
    for (const auto& slot : slots_) {
        if (!slot.active || slot.palmRejected) {
            continue;
        }
        ++snap.activeFingers;
        if (slot.role == ZoneRole::Thumbstick) {
            const float dx = slot.currX - stick_.centerX;
            const float dy = slot.currY - stick_.centerY;
            const float dist = std::hypot(dx, dy);
            if (dist > stick_.innerDeadzonePx && dist > 1e-5f) {
                const float norm = std::clamp((dist - stick_.innerDeadzonePx) / span, 0.0f, 1.0f);
                snap.stickX = (dx / dist) * norm;
                snap.stickY = (dy / dist) * norm;
                snap.stickMagnitude = norm;
            }
        } else if (slot.role != ZoneRole::None && slot.actionId < 32u) {
            snap.activeButtonMask |= (1u << slot.actionId);
        }
    }
    return snap;
}

} // namespace pra::input::touchscreen
