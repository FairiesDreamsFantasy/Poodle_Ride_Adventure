// SPDX-License-Identifier: GPL-3.0-or-later
#include "zero_pii_fnv1a_media_trace_engine.hpp"

namespace poodleride::system::zeropiimediatrace {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraSecFnvMetrics raw = ::pra_sec_fnv_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_sec_fnv_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_sec_fnv_verify_invariants();
}

} // namespace poodleride::system::zeropiimediatrace
