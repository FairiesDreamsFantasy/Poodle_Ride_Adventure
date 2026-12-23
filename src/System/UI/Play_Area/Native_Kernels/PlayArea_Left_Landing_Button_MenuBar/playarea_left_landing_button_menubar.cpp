// SPDX-License-Identifier: GPL-3.0-or-later
#include "playarea_left_landing_button_menubar.hpp"

namespace poodleride::system::playarealeftbtn {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraUiPaLbtnMetrics raw = ::pra_ui_pa_lbtn_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_ui_pa_lbtn_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_ui_pa_lbtn_verify_invariants();
}

} // namespace poodleride::system::playarealeftbtn
