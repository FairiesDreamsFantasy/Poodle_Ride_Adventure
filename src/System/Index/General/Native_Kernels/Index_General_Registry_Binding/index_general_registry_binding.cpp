// SPDX-License-Identifier: GPL-3.0-or-later
#include "index_general_registry_binding.hpp"

namespace poodleride::system::index_general_registry_binding {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraIdxGenMetrics raw = ::pra_idx_gen_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_idx_gen_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_idx_gen_verify_invariants();
}

} // namespace poodleride::system::index_general_registry_binding
