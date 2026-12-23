/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Surround Ambisonics & FFT Engine (C++20 Implementation)
 */

#include "surround_ambisonics_and_fft_engine.hpp"

#include <algorithm>

namespace pra::sound::spectral {

SurroundAmbisonicsAndFftEngine::SurroundAmbisonicsAndFftEngine(std::size_t fftSize,
                                                               double sampleRateHz)
    : fftSize_(pra_fft_is_power_of_two(fftSize) ? fftSize : 1024u),
      sampleRateHz_(std::clamp(sampleRateHz, 8000.0, 192000.0)),
      workBins_(fftSize_),
      currentMag_((fftSize_ >> 1u) + 1u, 0.0),
      previousMag_((fftSize_ >> 1u) + 1u, 0.0),
      hasPreviousMag_(false),
      layout_{} {
    pra_ambi_layout_preset_50(&layout_);
}

pra_spectral_features_t
SurroundAmbisonicsAndFftEngine::analyzeFrame(std::span<const float> monoFrame,
                                             pra_window_type_t window) {
    pra_spectral_features_t features{};
    if (monoFrame.size() < fftSize_) return features;

    pra_fft_apply_window(window, monoFrame.data(), workBins_.data(), fftSize_);
    if (pra_fft_forward(workBins_.data(), fftSize_) != 0) return features;

    pra_fft_magnitude_spectrum(workBins_.data(), fftSize_, currentMag_.data());
    pra_fft_extract_features(currentMag_.data(),
                             hasPreviousMag_ ? previousMag_.data() : nullptr,
                             fftSize_, sampleRateHz_, &features);
    previousMag_ = currentMag_;
    hasPreviousMag_ = true;
    return features;
}

void SurroundAmbisonicsAndFftEngine::useLayoutQuad() {
    pra_ambi_layout_preset_quad(&layout_);
}

void SurroundAmbisonicsAndFftEngine::useLayout50() {
    pra_ambi_layout_preset_50(&layout_);
}

void SurroundAmbisonicsAndFftEngine::useLayoutOctagonal() {
    pra_ambi_layout_preset_octa(&layout_);
}

std::array<double, PRA_AMBI_MAX_SPEAKERS>
SurroundAmbisonicsAndFftEngine::renderSoundfieldSample(double monoSample,
                                                       double azimuthRad,
                                                       double elevationRad,
                                                       double headYawRad,
                                                       double headPitchRad,
                                                       double headRollRad) const {
    pra_foa_frame_t encoded{};
    pra_foa_frame_t rotated{};
    pra_ambi_encode_foa(monoSample, azimuthRad, elevationRad, &encoded);
    pra_ambi_rotate_foa(&encoded, headYawRad, headPitchRad, headRollRad, &rotated);

    std::array<double, PRA_AMBI_MAX_SPEAKERS> speakers{};
    pra_ambi_decode_foa(&rotated, &layout_, speakers.data());
    return speakers;
}

} // namespace pra::sound::spectral
