// SPDX-License-Identifier: GPL-3.0-or-later
#include "specialeffects_poof_radial_expansion.hpp"

namespace poodleride::system::specialeffects_poof_radial_expansion {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraSfxPofMetrics raw = ::pra_sfx_pof_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_sfx_pof_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_sfx_pof_verify_invariants();
}

} // namespace poodleride::system::specialeffects_poof_radial_expansion
