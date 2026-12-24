// SPDX-License-Identifier: GPL-3.0-or-later
#include "playarea_storybook_warp_restore_banner.hpp"

namespace poodleride::system::playareawarpbanner {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraUiPaWrpMetrics raw = ::pra_ui_pa_wrp_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_ui_pa_wrp_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_ui_pa_wrp_verify_invariants();
}

} // namespace poodleride::system::playareawarpbanner
