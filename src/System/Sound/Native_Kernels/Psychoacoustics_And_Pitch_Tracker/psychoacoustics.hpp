/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Psychoacoustics & YIN Pitch Tracker Kernel (C++20 Header)
 */
#pragma once

#include <array>
#include <cstddef>
#include <span>

namespace pra::sound::psychoacoustics {

inline constexpr std::size_t kBarkBands = 24;
inline constexpr std::size_t kIso226Points = 29;

struct PitchEstimate {
    double frequencyHz = 0.0;
    double confidence = 0.0;
    double aperiodicity = 1.0;
    bool voiced = false;
};

struct MaskingProfile {
    std::array<double, kBarkBands> bandPowerDb{};
    std::array<double, kBarkBands> thresholdDb{};
    std::array<double, kBarkBands> smrDb{};
    double totalLoudnessSone = 0.0;
};

[[nodiscard]] double hzToBark(double hz) noexcept;
[[nodiscard]] double barkToHz(double bark) noexcept;
[[nodiscard]] double hzToErbRate(double hz) noexcept;
[[nodiscard]] double erbRateToHz(double erbRate) noexcept;
[[nodiscard]] double erbBandwidthHz(double hz) noexcept;
[[nodiscard]] double hzToMel(double hz) noexcept;
[[nodiscard]] double melToHz(double mel) noexcept;

[[nodiscard]] double iso226SplForPhon(double freqHz, double phon) noexcept;
[[nodiscard]] double iso226EqualLoudnessGainDb(double freqHz, double refPhon) noexcept;
[[nodiscard]] double phonToSone(double phon) noexcept;
[[nodiscard]] double soneToPhon(double sone) noexcept;

[[nodiscard]] double schroederSpreadingDb(double dzBark) noexcept;
[[nodiscard]] MaskingProfile computeBarkMasking(
    const std::array<double, kBarkBands>& bandEnergyLinear,
    double absoluteOffsetDb) noexcept;

[[nodiscard]] PitchEstimate estimatePitchYin(
    std::span<const double> samples,
    double sampleRate,
    double minHz = 60.0,
    double maxHz = 1200.0,
    double threshold = 0.15);

[[nodiscard]] double spectralFlatnessTonality(std::span<const double> magSq) noexcept;

} // namespace pra::sound::psychoacoustics
