/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — FM & Subtractive Synth Engine (C++20 Header)
 */

#ifndef PRA_FM_AND_SUBTRACTIVE_SYNTH_ENGINE_HPP
#define PRA_FM_AND_SUBTRACTIVE_SYNTH_ENGINE_HPP

#include "fm_and_subtractive_synth_kernel.h"

#include <cstdint>
#include <span>

namespace pra::sound::synth {

enum class FmPreset : std::uint32_t {
    ElectricPianoBell = 0,
    WarmMarimbaWood = 1,
    BrassFanfare = 2,
    CrystallineChime = 3
};

class FmAndSubtractiveSynthEngine {
public:
    explicit FmAndSubtractiveSynthEngine(double sampleRateHz = 48000.0);

    void loadPreset(FmPreset preset);
    void setMasterFilter(double cutoffHz, double q);

    int noteOn(std::uint8_t midiNote, double velocity = 0.85);
    void noteOff(std::uint8_t midiNote);
    void allNotesOff();

    void renderMono(std::span<float> output);
    [[nodiscard]] std::uint32_t activeVoiceCount() const noexcept;

private:
    double sampleRateHz_;
    pra_poly_fm_synth_t synth_;
};

} // namespace pra::sound::synth

#endif // PRA_FM_AND_SUBTRACTIVE_SYNTH_ENGINE_HPP
