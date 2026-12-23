// SPDX-License-Identifier: GPL-3.0-or-later
#include "reg_index_system_constants_hub.hpp"

namespace poodleride::system::regindexhub {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraRegIdxCMetrics raw = ::pra_reg_idx_c_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_reg_idx_c_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_reg_idx_c_verify_invariants();
}

} // namespace poodleride::system::regindexhub
