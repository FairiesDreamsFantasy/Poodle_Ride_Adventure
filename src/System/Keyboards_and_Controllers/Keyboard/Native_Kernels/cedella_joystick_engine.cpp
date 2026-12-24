/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Cedella Emulated Joystick Engine (C++20 Implementation)
 */

#include "cedella_joystick_engine.hpp"

#include <algorithm>
#include <cmath>

namespace pra::input::keyboard {

namespace {
constexpr double kPi = 3.14159265358979323846;

constexpr std::uint32_t kNum1 = 1u << 0;
constexpr std::uint32_t kNum2 = 1u << 1;
constexpr std::uint32_t kNum3 = 1u << 2;
constexpr std::uint32_t kNum4 = 1u << 3;
constexpr std::uint32_t kNum6 = 1u << 4;
constexpr std::uint32_t kNum7 = 1u << 5;
constexpr std::uint32_t kNum8 = 1u << 6;
constexpr std::uint32_t kNum9 = 1u << 7;

constexpr std::uint32_t kArrUp = 1u << 8;
constexpr std::uint32_t kArrDown = 1u << 9;
constexpr std::uint32_t kArrLeft = 1u << 10;
constexpr std::uint32_t kArrRight = 1u << 11;
constexpr std::uint32_t kKeyW = 1u << 12;
constexpr std::uint32_t kKeyA = 1u << 13;
constexpr std::uint32_t kKeyS = 1u << 14;
constexpr std::uint32_t kKeyD = 1u << 15;
} // namespace

CedellaJoystickEngine::CedellaJoystickEngine(double initialHeadingDeg) noexcept
    : headingDeg_(wrapAngleDeg(initialHeadingDeg)),
      lastAnnounced_(sectorForHeading(headingDeg_)) {}

double CedellaJoystickEngine::wrapAngleDeg(double deg) noexcept {
    double w = std::fmod(deg, 360.0);
    if (w < 0.0) {
        w += 360.0;
    }
    return (w >= 360.0) ? 0.0 : w;
}

double CedellaJoystickEngine::angularDistanceDeg(double aDeg, double bDeg) noexcept {
    const double diff = std::fmod(aDeg - bDeg + 540.0, 360.0) - 180.0;
    return std::fabs(diff);
}

CompassSector CedellaJoystickEngine::sectorForHeading(double deg) noexcept {
    const double norm = wrapAngleDeg(deg);
    const int idx = static_cast<int>(std::floor((norm + 22.5) / kSectorWidthDeg)) % 8;
    return static_cast<CompassSector>(idx);
}

std::string_view CedellaJoystickEngine::sectorName(CompassSector sector) noexcept {
    static constexpr std::array<std::string_view, 8> kNames{
        "North", "Northeast", "East", "Southeast",
        "South", "Southwest", "West", "Northwest"
    };
    const auto idx = static_cast<std::size_t>(sector);
    return idx < kNames.size() ? kNames[idx] : "North";
}

void CedellaJoystickEngine::setUiMode(bool uiModeActive) noexcept {
    uiMode_ = uiModeActive;
}

void CedellaJoystickEngine::adjustGaitTier(int delta) noexcept {
    const int clamped = std::clamp(static_cast<int>(gaitTier_) + delta, 0, 5);
    gaitTier_ = static_cast<std::uint8_t>(clamped);
}

double CedellaJoystickEngine::headingDeg() const noexcept {
    return headingDeg_;
}

std::uint8_t CedellaJoystickEngine::gaitTier() const noexcept {
    return gaitTier_;
}

CedellaFrameResult CedellaJoystickEngine::update(
    std::uint32_t keyMask,
    double dtSec,
    double baseSpeedFps
) noexcept {
    CedellaFrameResult res{};
    res.headingDeg = headingDeg_;
    res.announcedSector = lastAnnounced_;
    res.gaitTier = gaitTier_;

    const std::uint32_t rising = keyMask & (~prevMask_);

    if (uiMode_) {
        if (rising & kArrUp) {
            res.uiNav = UiNavDirection::Up;
        } else if (rising & kArrDown) {
            res.uiNav = UiNavDirection::Down;
        } else if (rising & kArrLeft) {
            res.uiNav = UiNavDirection::Left;
        } else if (rising & kArrRight) {
            res.uiNav = UiNavDirection::Right;
        }
        prevMask_ = keyMask;
        return res;
    }

    const double dt = std::clamp(dtSec, 0.0, 0.25);
    const double speed = std::max(0.0, baseSpeedFps);

    const bool smoothLeft = (keyMask & kNum4) != 0u;
    const bool smoothRight = (keyMask & kNum6) != 0u;
    if (smoothLeft != smoothRight) {
        const double dir = smoothRight ? 1.0 : -1.0;
        headingDeg_ = wrapAngleDeg(headingDeg_ + dir * kCedellaSmoothRotDegPerSec * dt);
        res.nonSnappingActive = true;

        const CompassSector candidate = sectorForHeading(headingDeg_);
        if (candidate != lastAnnounced_) {
            const double center = static_cast<double>(candidate) * kSectorWidthDeg;
            if (angularDistanceDeg(headingDeg_, center) <= (22.5 - kSectorHysteresisDeg)) {
                lastAnnounced_ = candidate;
                res.shouldAnnounce = true;
                res.announcedSector = candidate;
            }
        }
    }

    const bool snapLeft = (rising & kArrLeft) != 0u;
    const bool snapRight = (rising & kArrRight) != 0u;
    if (snapLeft != snapRight) {
        const double step = snapRight ? kArrowSnapStepDeg : -kArrowSnapStepDeg;
        const double snapped = std::round((headingDeg_ + step) / kArrowSnapStepDeg) * kArrowSnapStepDeg;
        headingDeg_ = wrapAngleDeg(snapped);
        const CompassSector sec = sectorForHeading(headingDeg_);
        lastAnnounced_ = sec;
        res.shouldAnnounce = true;
        res.announcedSector = sec;
    }

    double localFwd = 0.0;
    double localRight = 0.0;
    bool cedellaMove = false;

    if (keyMask & kNum8) { localFwd += 1.0; cedellaMove = true; }
    if (keyMask & kNum2) { localFwd -= 1.0; cedellaMove = true; }
    if (keyMask & kNum7) { localFwd += 1.0; localRight -= 1.0; cedellaMove = true; }
    if (keyMask & kNum9) { localFwd += 1.0; localRight += 1.0; cedellaMove = true; }
    if (keyMask & kNum1) { localFwd -= 1.0; localRight -= 1.0; cedellaMove = true; }
    if (keyMask & kNum3) { localFwd -= 1.0; localRight += 1.0; cedellaMove = true; }

    if (!cedellaMove) {
        if ((keyMask & kArrUp) || (keyMask & kKeyW)) { localFwd += 1.0; }
        if ((keyMask & kArrDown) || (keyMask & kKeyS)) { localFwd -= 1.0; }
        if (keyMask & kKeyD) { localRight += 1.0; }
        if (keyMask & kKeyA) { localRight -= 1.0; }
    } else {
        res.nonSnappingActive = true;
    }

    const double mag = std::hypot(localFwd, localRight);
    if (mag > 1e-6) {
        const double nf = localFwd / mag;
        const double nr = localRight / mag;
        const double rad = headingDeg_ * (kPi / 180.0);
        const double fwdX = std::sin(rad);
        const double fwdY = -std::cos(rad);
        const double rightX = std::cos(rad);
        const double rightY = std::sin(rad);

        const double dist = speed * dt;
        res.deltaX = (nf * fwdX + nr * rightX) * dist;
        res.deltaY = (nf * fwdY + nr * rightY) * dist;
    }

    res.headingDeg = headingDeg_;
    prevMask_ = keyMask;
    return res;
}

} // namespace pra::input::keyboard
