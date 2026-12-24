/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Acoustic Waveguide & 2D FDTD Modal Engine (C++20 Implementation)
 */

#include "acoustic_waveguide_and_modal_engine.hpp"

#include <algorithm>

namespace pra::sound::waveguide {

AcousticWaveguideAndModalEngine::AcousticWaveguideAndModalEngine(double sampleRateHz)
    : sampleRateHz_(std::clamp(sampleRateHz, 8000.0, 192000.0)),
      string_{},
      tube_{},
      membrane_{} {
    pra_wg_string_init(&string_, sampleRateHz_, 220.0, 0.996, 0.65);
    static constexpr std::array<double, 6> kDefaultTubeAreas = {
        1.2, 1.8, 2.4, 2.0, 1.5, 2.8
    };
    pra_kl_tube_init(&tube_, kDefaultTubeAreas.data(),
                     static_cast<std::uint32_t>(kDefaultTubeAreas.size()), -0.82, 0.75);
    pra_fdtd_init(&membrane_, sampleRateHz_, 180.0, 0.025, 0.0025);
}

void AcousticWaveguideAndModalEngine::pluckString(double freqHz, double amplitude,
                                                  double pickPos, double damping,
                                                  double brightness, std::uint32_t seed) {
    pra_wg_string_init(&string_, sampleRateHz_, freqHz, damping, brightness);
    pra_wg_string_pluck(&string_, amplitude, pickPos, seed);
}

void AcousticWaveguideAndModalEngine::renderString(std::span<float> output) {
    if (output.empty()) return;
    pra_wg_string_render(&string_, output.data(), output.size());
}

void AcousticWaveguideAndModalEngine::configureTube(std::span<const double> crossSectionAreas,
                                                    double lipReflection,
                                                    double glottisReflection) {
    const auto count = static_cast<std::uint32_t>(
        std::min<std::size_t>(crossSectionAreas.size(), PRA_KL_MAX_SECTIONS));
    pra_kl_tube_init(&tube_, crossSectionAreas.data(), count, lipReflection, glottisReflection);
}

void AcousticWaveguideAndModalEngine::processTube(std::span<const float> excitation,
                                                  std::span<float> output) {
    const std::size_t frames = std::min(excitation.size(), output.size());
    for (std::size_t n = 0; n < frames; ++n) {
        output[n] = static_cast<float>(pra_kl_tube_tick(&tube_, static_cast<double>(excitation[n])));
    }
}

void AcousticWaveguideAndModalEngine::configureMembrane(double waveSpeedMps,
                                                        double gridSpacingM,
                                                        double dampingSigma) {
    pra_fdtd_init(&membrane_, sampleRateHz_, waveSpeedMps, gridSpacingM, dampingSigma);
}

void AcousticWaveguideAndModalEngine::strikeMembrane(std::uint32_t gx, std::uint32_t gy,
                                                     double amplitude, double radiusCells) {
    pra_fdtd_strike(&membrane_, gx, gy, amplitude, radiusCells);
}

void AcousticWaveguideAndModalEngine::renderMembrane(std::uint32_t listenX,
                                                     std::uint32_t listenY,
                                                     std::span<float> output) {
    for (float& sample : output) {
        sample = static_cast<float>(pra_fdtd_step_and_sample(&membrane_, listenX, listenY));
    }
}

} // namespace pra::sound::waveguide
