// SPDX-License-Identifier: GPL-3.0-or-later
#include "eme_passive_browser_immunity.hpp"

namespace poodleride::system::passiveeme {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraSecEmeMetrics raw = ::pra_sec_eme_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_sec_eme_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_sec_eme_verify_invariants();
}

} // namespace poodleride::system::passiveeme
