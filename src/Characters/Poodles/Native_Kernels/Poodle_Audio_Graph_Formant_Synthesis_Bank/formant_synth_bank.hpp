/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_FORMANT_SYNTH_BANK_HPP
#define PRA_PDL_FORMANT_SYNTH_BANK_HPP

#include "formant_synth_bank.h"
#include <vector>

namespace pra::poodles::audio {

class FormantSynthBank final {
public:
    explicit FormantSynthBank(PraPdlVoiceProfileId id = PRA_PDL_VOICE_ABIGAY, double sample_rate_hz = 48000.0);

    [[nodiscard]] std::vector<double> RenderYip(double duration_s = 0.22);
    [[nodiscard]] const PraPdlVoicePreset &Preset() const noexcept { return engine_.preset; }

private:
    PraPdlFormantSynthEngine engine_{};
};

} // namespace pra::poodles::audio

#endif /* PRA_PDL_FORMANT_SYNTH_BANK_HPP */
