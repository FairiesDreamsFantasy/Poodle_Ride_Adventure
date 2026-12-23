/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Audio Buffer & Prosody Engine (C++20 Implementation)
 */

#include "audio_buffer_and_prosody_engine.hpp"

#include <algorithm>
#include <cmath>
#include <string>

namespace pra::sound::streaming {

AudioBufferAndProsodyEngine::AudioBufferAndProsodyEngine(double sampleRateHz,
                                                         bool ipadosSafeMode)
    : sampleRateHz_(std::clamp(sampleRateHz, 8000.0, 192000.0)),
      ring_{},
      formants_{},
      tts_{} {
    pra_ring_init(&ring_);
    pra_formant_bank_init(&formants_, sampleRateHz_, PRA_VOWEL_A);
    pra_tts_scheduler_init(&tts_, ipadosSafeMode ? 1u : 0u);
}

std::uint32_t AudioBufferAndProsodyEngine::pushStereo(std::span<const float> left,
                                                      std::span<const float> right) {
    const auto frames = static_cast<std::uint32_t>(std::min(left.size(), right.size()));
    return pra_ring_push(&ring_, left.data(), right.data(), frames);
}

std::uint32_t AudioBufferAndProsodyEngine::popStereo(std::span<float> left,
                                                     std::span<float> right) {
    const auto frames = static_cast<std::uint32_t>(std::min(left.size(), right.size()));
    return pra_ring_pop(&ring_, left.data(), right.data(), frames);
}

std::uint32_t AudioBufferAndProsodyEngine::bufferedFrames() const noexcept {
    return pra_ring_available_read(&ring_);
}

std::vector<float>
AudioBufferAndProsodyEngine::resampleMono(std::span<const float> input,
                                          double inRateHz,
                                          double outRateHz) const {
    if (input.empty() || inRateHz <= 0.0 || outRateHz <= 0.0) return {};
    const auto estOut = static_cast<std::size_t>(
        std::ceil(static_cast<double>(input.size()) * (outRateHz / inRateHz))) + 4u;
    std::vector<float> output(estOut, 0.0f);
    const std::size_t written = pra_resampler_convert_mono(
        input.data(), input.size(), inRateHz, output.data(), output.size(), outRateHz);
    output.resize(written);
    return output;
}

void AudioBufferAndProsodyEngine::selectVowel(pra_vowel_id_t vowel) {
    pra_formant_bank_init(&formants_, sampleRateHz_, vowel);
}

void AudioBufferAndProsodyEngine::synthesizeFormantBuzz(double pitchHz,
                                                        std::span<float> monoOut) {
    const double f0 = std::clamp(pitchHz, 55.0, 620.0);
    const double dt = f0 / sampleRateHz_;
    double phase = 0.0;
    for (float& sample : monoOut) {
        /* Rosenberg-style asymmetric glottal pulse approximation */
        const double exc = (phase < 0.4)
            ? std::sin(3.141592653589793 * (phase / 0.4))
            : -0.15 * std::exp(-12.0 * (phase - 0.4));
        sample = static_cast<float>(pra_formant_bank_tick(&formants_, exc));
        phase += dt;
        if (phase >= 1.0) phase -= 1.0;
    }
}

bool AudioBufferAndProsodyEngine::enqueueAnnouncement(std::string_view text,
                                                      std::uint32_t priority,
                                                      bool interrupt,
                                                      double nowMs) {
    std::string owned(text);
    return pra_tts_enqueue(&tts_, owned.c_str(), priority, interrupt ? 1u : 0u, nowMs) == 1;
}

bool AudioBufferAndProsodyEngine::pollAnnouncement(double nowMs,
                                                   pra_tts_utterance_t& out) {
    return pra_tts_poll_next(&tts_, nowMs, &out) == 1;
}

} // namespace pra::sound::streaming
