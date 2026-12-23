// SPDX-License-Identifier: GPL-3.0-or-later
#include "gemini_general_client_timeout_budget.hpp"

namespace poodleride::system::gemini_general_client_timeout_budget {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraGaiGenMetrics raw = ::pra_gai_gen_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_gai_gen_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_gai_gen_verify_invariants();
}

} // namespace poodleride::system::gemini_general_client_timeout_budget
