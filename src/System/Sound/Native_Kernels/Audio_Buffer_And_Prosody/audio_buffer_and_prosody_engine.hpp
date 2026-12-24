/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Audio Buffer & Prosody Engine (C++20 Header)
 */

#ifndef PRA_AUDIO_BUFFER_AND_PROSODY_ENGINE_HPP
#define PRA_AUDIO_BUFFER_AND_PROSODY_ENGINE_HPP

#include "audio_buffer_and_prosody_kernel.h"

#include <cstdint>
#include <span>
#include <string_view>
#include <vector>

namespace pra::sound::streaming {

class AudioBufferAndProsodyEngine {
public:
    explicit AudioBufferAndProsodyEngine(double sampleRateHz = 48000.0,
                                         bool ipadosSafeMode = true);

    std::uint32_t pushStereo(std::span<const float> left, std::span<const float> right);
    std::uint32_t popStereo(std::span<float> left, std::span<float> right);
    [[nodiscard]] std::uint32_t bufferedFrames() const noexcept;

    [[nodiscard]] std::vector<float>
    resampleMono(std::span<const float> input, double inRateHz, double outRateHz) const;

    void selectVowel(pra_vowel_id_t vowel);
    void synthesizeFormantBuzz(double pitchHz, std::span<float> monoOut);

    bool enqueueAnnouncement(std::string_view text, std::uint32_t priority,
                             bool interrupt, double nowMs);
    bool pollAnnouncement(double nowMs, pra_tts_utterance_t& out);

private:
    double sampleRateHz_;
    pra_spsc_stereo_ring_t ring_;
    pra_formant_bank_t formants_;
    pra_tts_scheduler_t tts_;
};

} // namespace pra::sound::streaming

#endif // PRA_AUDIO_BUFFER_AND_PROSODY_ENGINE_HPP
