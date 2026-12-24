// SPDX-License-Identifier: GPL-3.0-or-later
#include "playarea_phone_portrait_retro_upper_layout.hpp"

namespace poodleride::system::playareaphone {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraUiPaPhnMetrics raw = ::pra_ui_pa_phn_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_ui_pa_phn_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_ui_pa_phn_verify_invariants();
}

} // namespace poodleride::system::playareaphone
