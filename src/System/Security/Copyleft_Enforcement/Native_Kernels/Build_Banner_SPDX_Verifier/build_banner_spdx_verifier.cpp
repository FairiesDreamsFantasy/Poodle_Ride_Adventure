// SPDX-License-Identifier: GPL-3.0-or-later
#include "build_banner_spdx_verifier.hpp"

namespace poodleride::system::buildbanner {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraSecBnrMetrics raw = ::pra_sec_bnr_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_sec_bnr_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_sec_bnr_verify_invariants();
}

} // namespace poodleride::system::buildbanner
