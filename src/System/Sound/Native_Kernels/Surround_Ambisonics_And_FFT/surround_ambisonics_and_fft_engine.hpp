/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Surround Ambisonics & FFT Engine (C++20 Header)
 */

#ifndef PRA_SURROUND_AMBISONICS_AND_FFT_ENGINE_HPP
#define PRA_SURROUND_AMBISONICS_AND_FFT_ENGINE_HPP

#include "surround_ambisonics_and_fft_kernel.h"

#include <array>
#include <cstdint>
#include <span>
#include <vector>

namespace pra::sound::spectral {

class SurroundAmbisonicsAndFftEngine {
public:
    explicit SurroundAmbisonicsAndFftEngine(std::size_t fftSize = 1024u,
                                            double sampleRateHz = 48000.0);

    [[nodiscard]] pra_spectral_features_t
    analyzeFrame(std::span<const float> monoFrame,
                 pra_window_type_t window = PRA_WIN_BLACKMAN_HARRIS);

    void useLayoutQuad();
    void useLayout50();
    void useLayoutOctagonal();

    [[nodiscard]] std::array<double, PRA_AMBI_MAX_SPEAKERS>
    renderSoundfieldSample(double monoSample, double azimuthRad,
                           double elevationRad, double headYawRad,
                           double headPitchRad, double headRollRad) const;

    [[nodiscard]] std::size_t fftSize() const noexcept { return fftSize_; }
    [[nodiscard]] std::uint32_t speakerCount() const noexcept { return layout_.speaker_count; }

private:
    std::size_t fftSize_;
    double sampleRateHz_;
    std::vector<pra_complex_t> workBins_;
    std::vector<double> currentMag_;
    std::vector<double> previousMag_;
    bool hasPreviousMag_;
    pra_speaker_layout_t layout_;
};

} // namespace pra::sound::spectral

#endif // PRA_SURROUND_AMBISONICS_AND_FFT_ENGINE_HPP
