// SPDX-License-Identifier: GPL-3.0-or-later
#include "playarea_tablet_portrait_zero_grill_layout.hpp"

namespace poodleride::system::playareatablet {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraUiPaTblMetrics raw = ::pra_ui_pa_tbl_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_ui_pa_tbl_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_ui_pa_tbl_verify_invariants();
}

} // namespace poodleride::system::playareatablet
