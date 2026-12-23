// SPDX-License-Identifier: GPL-3.0-or-later
#include "open_browser_failopen_classifier.hpp"

namespace poodleride::system::openbrowser {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraSecBrwMetrics raw = ::pra_sec_brw_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_sec_brw_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_sec_brw_verify_invariants();
}

} // namespace poodleride::system::openbrowser
