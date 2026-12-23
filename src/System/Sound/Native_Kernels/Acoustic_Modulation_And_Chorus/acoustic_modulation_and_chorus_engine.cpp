/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Acoustic Modulation & Chorus Engine (C++20 Implementation)
 */

#include "acoustic_modulation_and_chorus_engine.hpp"

#include <algorithm>

namespace pra::sound::modulation {

AcousticModulationAndChorusEngine::AcousticModulationAndChorusEngine(double sampleRateHz)
    : sampleRateHz_(std::clamp(sampleRateHz, 8000.0, 192000.0)),
      chorus_{},
      phaser_{},
      shifter_{} {
    pra_chorus_init(&chorus_, sampleRateHz_, 0.65, 11.0, 4.2, 0.18, 0.35);
    pra_phaser6_init(&phaser_, sampleRateHz_, 0.35, 320.0, 2600.0, 0.45, 0.50);
    pra_hilbert_init(&shifter_, sampleRateHz_, 0.0);
}

void AcousticModulationAndChorusEngine::configureChorus(double lfoRateHz, double baseDelayMs,
                                                        double depthMs, double feedback,
                                                        double wetMix) {
    pra_chorus_init(&chorus_, sampleRateHz_, lfoRateHz, baseDelayMs, depthMs, feedback, wetMix);
}

void AcousticModulationAndChorusEngine::configurePhaser(double lfoRateHz, double minHz,
                                                        double maxHz, double feedback,
                                                        double wetMix) {
    pra_phaser6_init(&phaser_, sampleRateHz_, lfoRateHz, minHz, maxHz, feedback, wetMix);
}

void AcousticModulationAndChorusEngine::configureFrequencyShifter(double shiftHz) {
    pra_hilbert_init(&shifter_, sampleRateHz_, shiftHz);
}

void AcousticModulationAndChorusEngine::processChorusStereo(std::span<float> left,
                                                            std::span<float> right) {
    const std::size_t frames = std::min(left.size(), right.size());
    if (frames > 0u) {
        pra_chorus_process_stereo(&chorus_, left.data(), right.data(), frames);
    }
}

void AcousticModulationAndChorusEngine::processPhaserMono(std::span<float> mono) {
    if (!mono.empty()) {
        pra_phaser6_process_mono(&phaser_, mono.data(), mono.size());
    }
}

void AcousticModulationAndChorusEngine::processShifterMono(std::span<float> mono) {
    if (!mono.empty()) {
        pra_hilbert_process_mono(&shifter_, mono.data(), mono.size());
    }
}

} // namespace pra::sound::modulation
