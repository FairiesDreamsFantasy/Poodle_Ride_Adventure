/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Granular & BGM Sequencer Engine (C++20 Implementation)
 */

#include "granular_and_bgm_sequencer_engine.hpp"

#include <algorithm>
#include <array>

namespace pra::sound::sequencer {

GranularAndBgmSequencerEngine::GranularAndBgmSequencerEngine(double sampleRateHz,
                                                             double initialBpm,
                                                             std::uint32_t seed)
    : transport_{},
      cloud_{} {
    pra_bgm_transport_init(&transport_, sampleRateHz, initialBpm, 4u);
    pra_granular_init(&cloud_, sampleRateHz, 18.0, 0.085, seed);
}

void GranularAndBgmSequencerEngine::rampTempo(double targetBpm, double slewBpmPerSec) {
    pra_bgm_transport_set_tempo_ramp(&transport_, targetBpm, slewBpmPerSec);
}

std::uint32_t GranularAndBgmSequencerEngine::advanceTransport(std::size_t frames) {
    return pra_bgm_transport_advance(&transport_, frames);
}

TransportSnapshot GranularAndBgmSequencerEngine::transportState() const noexcept {
    return TransportSnapshot{
        .bpm = transport_.bpm,
        .bar = transport_.current_bar,
        .beat = transport_.current_beat,
        .step16 = transport_.current_step16,
        .totalTicks = transport_.total_ticks,
    };
}

std::vector<bool>
GranularAndBgmSequencerEngine::buildEuclideanTrack(std::uint32_t pulses,
                                                   std::uint32_t steps,
                                                   std::uint32_t rotation) const {
    std::array<std::uint8_t, PRA_BGM_MAX_EUCLIDEAN_STEPS> raw{};
    const std::uint32_t n = pra_bgm_euclidean_pattern(pulses, steps, rotation, raw.data());
    std::vector<bool> track;
    track.reserve(n);
    for (std::uint32_t i = 0; i < n; ++i) {
        track.push_back(raw[i] != 0u);
    }
    return track;
}

int GranularAndBgmSequencerEngine::quantizeNote(int midiNote, int rootPitchClass,
                                                pra_music_scale_t scale) const noexcept {
    return pra_bgm_quantize_to_scale(midiNote, rootPitchClass, scale);
}

void GranularAndBgmSequencerEngine::configureCloud(double spawnRateHz,
                                                   double grainDurationS,
                                                   double pitchRatio,
                                                   double pitchJitter,
                                                   double panSpread) {
    cloud_.spawn_rate_hz = std::clamp(spawnRateHz, 1.0, 120.0);
    cloud_.grain_duration_s = std::clamp(grainDurationS, 0.015, 0.50);
    cloud_.pitch_ratio = std::clamp(pitchRatio, 0.25, 4.0);
    cloud_.pitch_jitter = std::clamp(pitchJitter, 0.0, 0.5);
    cloud_.pan_spread = std::clamp(panSpread, 0.0, 1.0);
}

void GranularAndBgmSequencerEngine::renderCloud(std::span<const float> sourceMono,
                                                std::span<float> outLeft,
                                                std::span<float> outRight) {
    const std::size_t frames = std::min(outLeft.size(), outRight.size());
    if (frames == 0u || sourceMono.size() < 2u) return;
    pra_granular_render_stereo(&cloud_, sourceMono.data(), sourceMono.size(),
                               outLeft.data(), outRight.data(), frames);
}

} // namespace pra::sound::sequencer
