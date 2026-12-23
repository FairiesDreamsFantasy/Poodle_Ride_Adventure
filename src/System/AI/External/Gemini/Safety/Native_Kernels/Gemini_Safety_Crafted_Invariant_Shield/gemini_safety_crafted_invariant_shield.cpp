// SPDX-License-Identifier: GPL-3.0-or-later
#include "gemini_safety_crafted_invariant_shield.hpp"

namespace poodleride::system::gemini_safety_crafted_invariant_shield {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraGaiSf2Metrics raw = ::pra_gai_sf2_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_gai_sf2_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_gai_sf2_verify_invariants();
}

} // namespace poodleride::system::gemini_safety_crafted_invariant_shield
