/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — HD Audio Mastering & Dither Engine (C++20 Implementation)
 */

#include "hd_audio_mastering_and_dither_engine.hpp"

#include <algorithm>

namespace pra::sound::hd {

HdAudioMasteringEngine::HdAudioMasteringEngine(double sampleRateHz,
                                               double stereoWidth,
                                               double bassMonoHz,
                                               std::uint32_t seed)
    : sampleRateHz_(std::clamp(sampleRateHz, 8000.0, 192000.0)),
      imager_{},
      tpLeft_{},
      tpRight_{},
      stereoMeter_{},
      ditherLeft_{},
      ditherRight_{} {
    pra_ms_imager_init(&imager_, sampleRateHz_, stereoWidth, bassMonoHz);
    pra_true_peak_init(&tpLeft_);
    pra_true_peak_init(&tpRight_);
    pra_stereo_meter_init(&stereoMeter_);
    pra_dither_init(&ditherLeft_, seed);
    pra_dither_init(&ditherRight_, seed ^ 0x9E3779B9u);
}

void HdAudioMasteringEngine::configureImaging(double stereoWidth, double bassMonoHz) {
    pra_ms_imager_init(&imager_, sampleRateHz_, stereoWidth, bassMonoHz);
}

void HdAudioMasteringEngine::processAndMeter(std::span<float> left, std::span<float> right) {
    const std::size_t frames = std::min(left.size(), right.size());
    if (frames == 0u) return;

    pra_ms_imager_process(&imager_, left.data(), right.data(), frames);
    pra_stereo_meter_feed(&stereoMeter_, left.data(), right.data(), frames);
    for (std::size_t n = 0; n < frames; ++n) {
        (void)pra_true_peak_tick(&tpLeft_, static_cast<double>(left[n]));
        (void)pra_true_peak_tick(&tpRight_, static_cast<double>(right[n]));
    }
}

std::vector<std::int16_t>
HdAudioMasteringEngine::exportInterleavedPcm16(std::span<const float> left,
                                               std::span<const float> right,
                                               bool noiseShaping) {
    const std::size_t frames = std::min(left.size(), right.size());
    std::vector<std::int16_t> pcm(frames * 2u, 0);
    if (frames > 0u) {
        pra_dither_encode_int16_stereo(&ditherLeft_, &ditherRight_,
                                       left.data(), right.data(),
                                       pcm.data(), frames,
                                       noiseShaping ? 1u : 0u);
    }
    return pcm;
}

HdMasterSummary HdAudioMasteringEngine::summary() const noexcept {
    HdMasterSummary s{};
    const double tpL = pra_true_peak_max_dbtp(&tpLeft_);
    const double tpR = pra_true_peak_max_dbtp(&tpRight_);
    s.maxTruePeakDbtp = std::max(tpL, tpR);
    pra_stereo_meter_report(&stereoMeter_, &s.stereoReport);
    return s;
}

void HdAudioMasteringEngine::resetMeters() {
    pra_true_peak_init(&tpLeft_);
    pra_true_peak_init(&tpRight_);
    pra_stereo_meter_init(&stereoMeter_);
}

} // namespace pra::sound::hd
