// SPDX-License-Identifier: GPL-3.0-or-later
#include "gemini_cs_ailearning_qpolicy_tensor.hpp"

namespace poodleride::system::gemini_cs_ailearning_qpolicy_tensor {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraGaiCs1Metrics raw = ::pra_gai_cs1_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_gai_cs1_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_gai_cs1_verify_invariants();
}

} // namespace poodleride::system::gemini_cs_ailearning_qpolicy_tensor
