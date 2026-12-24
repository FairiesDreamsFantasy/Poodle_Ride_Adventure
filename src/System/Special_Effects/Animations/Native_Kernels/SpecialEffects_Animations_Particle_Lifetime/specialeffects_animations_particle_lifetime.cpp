// SPDX-License-Identifier: GPL-3.0-or-later
#include "specialeffects_animations_particle_lifetime.hpp"

namespace poodleride::system::specialeffects_animations_particle_lifetime {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraSfxAnmMetrics raw = ::pra_sfx_anm_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_sfx_anm_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_sfx_anm_verify_invariants();
}

} // namespace poodleride::system::specialeffects_animations_particle_lifetime
