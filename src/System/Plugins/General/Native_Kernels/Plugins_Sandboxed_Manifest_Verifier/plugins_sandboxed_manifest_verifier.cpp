// SPDX-License-Identifier: GPL-3.0-or-later
#include "plugins_sandboxed_manifest_verifier.hpp"

namespace poodleride::system::plugins_sandboxed_manifest_verifier {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraPlgGenMetrics raw = ::pra_plg_gen_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_plg_gen_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_plg_gen_verify_invariants();
}

} // namespace poodleride::system::plugins_sandboxed_manifest_verifier
