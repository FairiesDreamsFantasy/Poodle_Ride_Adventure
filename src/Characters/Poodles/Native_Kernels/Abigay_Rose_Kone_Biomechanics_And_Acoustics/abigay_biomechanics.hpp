// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstdint>
#include <vector>

namespace pra::poodles::abigay {

enum class GaitMode : std::uint8_t {
    Idle = 0,
    NyhabinghiVerySlow = 1,
    NyhabinghiSlow = 2,
    Gallop123 = 3,
    JumpArc = 4
};

struct FrameMetrics {
    double poodleYOffset{};
    double riderLeanYOffset{};
    double headYOffset{};
    double noseMirrorRadiance{};
    double resonanceEnergy{};
    std::uint32_t beat123{};
};

class AbigayBiomechanicsEngine {
public:
    static constexpr double kBarkMainGain = 0.5125;
    static constexpr double kPettingGain = 1.040;
    static constexpr double kGallopPeriodMs = 400.0;
    static constexpr double kEchoPrimaryMs = 150.0;
    static constexpr double kEchoSecondaryMs = 300.0;
    static constexpr double kDryNoseRoughness = 0.140;

    AbigayBiomechanicsEngine() = default;

    FrameMetrics step(
        GaitMode mode,
        double dtMs,
        double riderLeanYOffset,
        double cosHalfAngle
    );

    [[nodiscard]] bool headStabilityInvariantHolds(double tolerance = 1e-9) const noexcept;
    [[nodiscard]] std::vector<double> synthesizeBowWaveform(
        std::size_t sampleCount,
        double sampleRateHz,
        bool indoorEcho
    ) const;

    [[nodiscard]] double phase() const noexcept { return phaseNorm_; }

private:
    double phaseNorm_{0.0};
    double lastPoodleY_{0.0};
    double lastHeadY_{0.0};
    double springVelocity_{0.0};
};

} // namespace pra::poodles::abigay
