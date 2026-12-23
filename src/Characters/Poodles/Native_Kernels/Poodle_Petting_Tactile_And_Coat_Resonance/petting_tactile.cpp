// SPDX-License-Identifier: GPL-3.0-or-later
#include "petting_tactile.hpp"

#include <algorithm>
#include <cmath>
#include <numbers>

namespace pra::poodles::petting {

double PettingTactileEngine::canonicalGain(CraftedPetProfile id) noexcept {
    switch (id) {
        case CraftedPetProfile::Abigay:
        case CraftedPetProfile::AnninneAmelia:
        case CraftedPetProfile::Dymond:
            return kGainStdA;
        case CraftedPetProfile::Abigail:
            return kGainAbigail;
        case CraftedPetProfile::Unknown:
        default:
            return 0.0;
    }
}

PettingTactileEngine::PettingTactileEngine(CraftedPetProfile id) noexcept
    : id_(id), targetGain_(canonicalGain(id)) {}

PettingSnapshot PettingTactileEngine::step(
    double palmPressureN,
    double strokeSpeedMps,
    double dtSec,
    double sampleRateHz
) noexcept {
    if (targetGain_ <= 0.0 || dtSec <= 0.0) return PettingSnapshot{};
    const double dt = std::clamp(dtSec, 1e-6, 0.05);
    const double press = std::clamp(palmPressureN, 0.0, 45.0);
    const double speed = std::clamp(std::abs(strokeSpeedMps), 0.0, 2.5);

    const double eq = press / 1.65;
    const double accel = 320.0 * (eq - dispMm_) - 34.0 * velMmS_;
    velMmS_ += accel * dt;
    dispMm_ = std::clamp(dispMm_ + velMmS_ * dt, 0.0, 28.0);

    const double excit = (speed * 0.48 + 0.04) * (0.3 + 0.7 * (dispMm_ / 18.0));
    const double fs = std::max(sampleRateHz, 8000.0);
    const double w0 = 2.0 * std::numbers::pi * (340.0 + 480.0 * speed) / fs;
    const double alpha = std::sin(w0) / (2.0 * 1.45);
    const double norm = 1.0 / (1.0 + alpha);
    const double b0 = alpha * norm;
    const double a1 = (-2.0 * std::cos(w0)) * norm;
    const double a2 = (1.0 - alpha) * norm;

    const double bp = b0 * excit + z1_;
    z1_ = -a1 * bp + z2_;
    z2_ = -b0 * excit - a2 * bp;

    const double rms = targetGain_ * std::clamp(std::abs(bp) + 0.28 * excit, 0.0, 1.0);
    affection_ = std::clamp(affection_ + ((press > 0.1 && speed > 0.02) ? 0.32 * dt : -0.08 * dt), 0.0, 1.0);
    return PettingSnapshot{targetGain_, dispMm_, rms, affection_, true};
}

} // namespace pra::poodles::petting
