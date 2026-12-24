/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Granular & BGM Sequencer Engine (C++20 Header)
 */

#ifndef PRA_GRANULAR_AND_BGM_SEQUENCER_ENGINE_HPP
#define PRA_GRANULAR_AND_BGM_SEQUENCER_ENGINE_HPP

#include "granular_and_bgm_sequencer_kernel.h"

#include <cstdint>
#include <span>
#include <vector>

namespace pra::sound::sequencer {

struct TransportSnapshot {
    double bpm;
    std::uint32_t bar;
    std::uint32_t beat;
    std::uint32_t step16;
    std::uint64_t totalTicks;
};

class GranularAndBgmSequencerEngine {
public:
    explicit GranularAndBgmSequencerEngine(double sampleRateHz = 48000.0,
                                           double initialBpm = 112.0,
                                           std::uint32_t seed = 0x5EED1234u);

    void rampTempo(double targetBpm, double slewBpmPerSec);
    std::uint32_t advanceTransport(std::size_t frames);
    [[nodiscard]] TransportSnapshot transportState() const noexcept;

    [[nodiscard]] std::vector<bool>
    buildEuclideanTrack(std::uint32_t pulses, std::uint32_t steps,
                        std::uint32_t rotation = 0u) const;

    [[nodiscard]] int quantizeNote(int midiNote, int rootPitchClass,
                                   pra_music_scale_t scale) const noexcept;

    void configureCloud(double spawnRateHz, double grainDurationS,
                        double pitchRatio, double pitchJitter, double panSpread);
    void renderCloud(std::span<const float> sourceMono,
                     std::span<float> outLeft,
                     std::span<float> outRight);

private:
    pra_bgm_transport_t transport_;
    pra_granular_cloud_t cloud_;
};

} // namespace pra::sound::sequencer

#endif // PRA_GRANULAR_AND_BGM_SEQUENCER_ENGINE_HPP
