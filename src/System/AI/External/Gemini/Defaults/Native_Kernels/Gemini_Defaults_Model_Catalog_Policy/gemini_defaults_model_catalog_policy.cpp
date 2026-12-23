// SPDX-License-Identifier: GPL-3.0-or-later
#include "gemini_defaults_model_catalog_policy.hpp"

namespace poodleride::system::gemini_defaults_model_catalog_policy {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraGaiDefMetrics raw = ::pra_gai_def_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_gai_def_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_gai_def_verify_invariants();
}

} // namespace poodleride::system::gemini_defaults_model_catalog_policy
