// SPDX-License-Identifier: GPL-3.0-or-later
#include "mobile_only_modal_visibility_gate.hpp"

namespace poodleride::system::mobilevisgate {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraModTchVisMetrics raw = ::pra_mod_tch_vis_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_mod_tch_vis_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_mod_tch_vis_verify_invariants();
}

} // namespace poodleride::system::mobilevisgate
