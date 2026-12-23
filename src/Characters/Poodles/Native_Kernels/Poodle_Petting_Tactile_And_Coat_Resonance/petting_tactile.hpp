// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstdint>

namespace pra::poodles::petting {

enum class CraftedPetProfile : std::uint8_t {
    Unknown = 0,
    Abigay = 1,
    AnninneAmelia = 2,
    Dymond = 3,
    Abigail = 4
};

struct PettingSnapshot {
    double targetGain{};
    double curlCompressionMm{};
    double frictionRms{};
    double affectionNorm{};
    bool routeVerified{false};
};

class PettingTactileEngine {
public:
    static constexpr double kGainStdA = 1.040;
    static constexpr double kGainAbigail = 1.050;

    explicit PettingTactileEngine(CraftedPetProfile id) noexcept;

    [[nodiscard]] static double canonicalGain(CraftedPetProfile id) noexcept;
    PettingSnapshot step(double palmPressureN, double strokeSpeedMps, double dtSec, double sampleRateHz = 48000.0) noexcept;

private:
    CraftedPetProfile id_;
    double targetGain_;
    double dispMm_{0.0};
    double velMmS_{0.0};
    double affection_{0.0};
    double z1_{0.0}, z2_{0.0};
};

} // namespace pra::poodles::petting
