/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — World Topology, Portals & Story Book State Kernel (C++20)
 */
#include "world_topology.hpp"

#include <algorithm>
#include <cmath>

namespace pra::engine::topology {

bool TarcistZone::isValid() const noexcept {
    return std::isfinite(widthFt) && std::isfinite(depthFt) &&
           std::fabs(widthFt - kSkyRampWidthFt) <= 1e-6 && depthFt > 0.0;
}

bool TarcistZone::contains(double xFt, double yFt) const noexcept {
    if (!isValid() || !std::isfinite(xFt) || !std::isfinite(yFt)) return false;
    const double hw = widthFt * 0.5;
    const double hd = depthFt * 0.5;
    return xFt >= centerXFt - hw && xFt <= centerXFt + hw &&
           yFt >= centerYFt - hd && yFt <= centerYFt + hd;
}

bool isStorybookNightHour(int hour24) noexcept {
    int h = hour24 % 24;
    if (h < 0) h += 24;
    return h >= kStorybookNightStartHour || h < kStorybookNightEndHour;
}

StorybookTheme resolveStorybookTheme(int hour24, StorybookTheme userDayTheme) noexcept {
    if (isStorybookNightHour(hour24)) return StorybookTheme::Night;
    return (userDayTheme == StorybookTheme::Cream) ? StorybookTheme::Cream : StorybookTheme::White;
}

PortalSession::PortalSession(int initialPoodleId) noexcept
    : activePoodleId_(initialPoodleId) {}

bool PortalSession::isAtStartingLevel0() const noexcept {
    return currentLevel_ == kStartingLevel && currentArea_ == WorldArea::RastaManorFoyer;
}

void PortalSession::transitionArea(WorldArea target) noexcept {
    const WorldArea prev = currentArea_;
    if (target == WorldArea::StorybookDecisionZone) {
        currentArea_ = target;
        return;
    }
    if (target == WorldArea::StorybookCourse) {
        if (!autoSwitchedForStorybook_ && activePoodleId_ != kDymondDaisyId) {
            savedPriorPoodleId_ = activePoodleId_;
            activePoodleId_ = kDymondDaisyId;
            autoSwitchedForStorybook_ = true;
        }
        currentArea_ = target;
        return;
    }
    if (target == WorldArea::WandasWarpHouse &&
        (prev == WorldArea::StorybookCourse || prev == WorldArea::StorybookDecisionZone)) {
        if (autoSwitchedForStorybook_ && savedPriorPoodleId_ >= 0) {
            activePoodleId_ = savedPriorPoodleId_;
        }
        savedPriorPoodleId_ = -1;
        autoSwitchedForStorybook_ = false;
        currentArea_ = target;
        return;
    }
    currentArea_ = target;
}

LobbyElevator::LobbyElevator(int startFloor, int minFloor, int maxFloor) noexcept
    : minFloor_(std::min(minFloor, maxFloor)), maxFloor_(std::max(minFloor, maxFloor)) {
    currentFloor_ = std::clamp(startFloor, minFloor_, maxFloor_);
    targetFloor_ = currentFloor_;
}

bool LobbyElevator::requestFloor(int targetFloor) noexcept {
    if (targetFloor < minFloor_ || targetFloor > maxFloor_) return false;
    targetFloor_ = targetFloor;
    if (targetFloor_ == currentFloor_) {
        if (phase_ == ElevatorPhase::IdleClosed || phase_ == ElevatorPhase::Closing) phase_ = ElevatorPhase::Opening;
    } else if (phase_ == ElevatorPhase::IdleClosed) {
        phase_ = ElevatorPhase::Moving;
        floorProgress_ = 0.0;
        humActive_ = true;
    } else if (phase_ == ElevatorPhase::Open || phase_ == ElevatorPhase::Opening) {
        phase_ = ElevatorPhase::Closing;
    }
    return true;
}

void LobbyElevator::step(double dtSec) noexcept {
    if (!std::isfinite(dtSec) || dtSec <= 0.0) return;
    const double dt = std::clamp(dtSec, 0.0, 0.25);
    beepTriggered_ = false;

    switch (phase_) {
        case ElevatorPhase::Opening:
            doorOpenRatio_ += dt * 0.85;
            if (doorOpenRatio_ >= 1.0) {
                doorOpenRatio_ = 1.0;
                phase_ = ElevatorPhase::Open;
                phaseTimerSec_ = 0.0;
                beepTriggered_ = true;
            }
            break;
        case ElevatorPhase::Open:
            phaseTimerSec_ += dt;
            if (phaseTimerSec_ >= 3.5 || targetFloor_ != currentFloor_) phase_ = ElevatorPhase::Closing;
            break;
        case ElevatorPhase::Closing:
            doorOpenRatio_ -= dt * 0.85;
            if (doorOpenRatio_ <= 0.0) {
                doorOpenRatio_ = 0.0;
                if (targetFloor_ != currentFloor_) {
                    phase_ = ElevatorPhase::Moving;
                    floorProgress_ = 0.0;
                    humActive_ = true;
                } else {
                    phase_ = ElevatorPhase::IdleClosed;
                    humActive_ = false;
                }
            }
            break;
        case ElevatorPhase::Moving:
            humActive_ = true;
            floorProgress_ += dt * 0.50;
            if (floorProgress_ >= 1.0) {
                floorProgress_ -= 1.0;
                currentFloor_ += (targetFloor_ > currentFloor_) ? 1 : -1;
                beepTriggered_ = true;
                if (currentFloor_ == targetFloor_) {
                    floorProgress_ = 0.0;
                    humActive_ = false;
                    phase_ = ElevatorPhase::Opening;
                }
            }
            break;
        case ElevatorPhase::IdleClosed:
            humActive_ = false;
            break;
    }
}

} // namespace pra::engine::topology
