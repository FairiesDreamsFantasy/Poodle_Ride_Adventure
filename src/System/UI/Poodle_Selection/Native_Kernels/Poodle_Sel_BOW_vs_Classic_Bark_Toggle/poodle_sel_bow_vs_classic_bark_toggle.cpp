// SPDX-License-Identifier: GPL-3.0-or-later
#include "poodle_sel_bow_vs_classic_bark_toggle.hpp"

namespace poodleride::system::poodleselbark {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraUiPsBowMetrics raw = ::pra_ui_ps_bow_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_ui_ps_bow_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_ui_ps_bow_verify_invariants();
}

} // namespace poodleride::system::poodleselbark
