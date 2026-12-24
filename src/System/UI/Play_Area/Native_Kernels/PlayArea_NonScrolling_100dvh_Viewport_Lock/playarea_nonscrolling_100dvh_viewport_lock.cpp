// SPDX-License-Identifier: GPL-3.0-or-later
#include "playarea_nonscrolling_100dvh_viewport_lock.hpp"

namespace poodleride::system::playareadvhlock {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraUiPaDvhMetrics raw = ::pra_ui_pa_dvh_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_ui_pa_dvh_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_ui_pa_dvh_verify_invariants();
}

} // namespace poodleride::system::playareadvhlock
