// SPDX-License-Identifier: GPL-3.0-or-later
#include "touch_deck_hitbox_and_min44px.hpp"

namespace poodleride::system::touchhitbox {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraModTchHitMetrics raw = ::pra_mod_tch_hit_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_mod_tch_hit_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_mod_tch_hit_verify_invariants();
}

} // namespace poodleride::system::touchhitbox
