/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "formant_synth_bank.hpp"
#include <cmath>

namespace pra::poodles::audio {

FormantSynthBank::FormantSynthBank(PraPdlVoiceProfileId id, double sample_rate_hz) {
    pra_pdl_synth_engine_init(&engine_, id, sample_rate_hz);
}

std::vector<double> FormantSynthBank::RenderYip(double duration_s) {
    const double dur = duration_s < 0.05 ? 0.05 : duration_s;
    const size_t n = static_cast<size_t>(std::ceil(dur * engine_.sample_rate_hz));
    std::vector<double> out(n, 0.0);
    pra_pdl_synth_render_block(&engine_, out.data(), out.size(), dur);
    return out;
}

} // namespace pra::poodles::audio
