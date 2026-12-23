/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Acoustic Modulation & Chorus Engine (C++20 Header)
 */

#ifndef PRA_ACOUSTIC_MODULATION_AND_CHORUS_ENGINE_HPP
#define PRA_ACOUSTIC_MODULATION_AND_CHORUS_ENGINE_HPP

#include "acoustic_modulation_and_chorus_kernel.h"

#include <span>

namespace pra::sound::modulation {

class AcousticModulationAndChorusEngine {
public:
    explicit AcousticModulationAndChorusEngine(double sampleRateHz = 48000.0);

    void configureChorus(double lfoRateHz, double baseDelayMs, double depthMs,
                         double feedback, double wetMix);
    void configurePhaser(double lfoRateHz, double minHz, double maxHz,
                         double feedback, double wetMix);
    void configureFrequencyShifter(double shiftHz);

    void processChorusStereo(std::span<float> left, std::span<float> right);
    void processPhaserMono(std::span<float> mono);
    void processShifterMono(std::span<float> mono);

private:
    double sampleRateHz_;
    pra_quad_chorus_t chorus_;
    pra_phaser6_t phaser_;
    pra_hilbert_shifter_t shifter_;
};

} // namespace pra::sound::modulation

#endif // PRA_ACOUSTIC_MODULATION_AND_CHORUS_ENGINE_HPP
