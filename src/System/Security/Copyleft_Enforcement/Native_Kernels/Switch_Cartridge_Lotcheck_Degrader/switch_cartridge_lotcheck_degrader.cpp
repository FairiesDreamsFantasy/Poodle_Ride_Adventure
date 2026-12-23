// SPDX-License-Identifier: GPL-3.0-or-later
#include "switch_cartridge_lotcheck_degrader.hpp"

namespace poodleride::system::switchdegradation {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraSecNxMetrics raw = ::pra_sec_nx_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_sec_nx_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_sec_nx_verify_invariants();
}

} // namespace poodleride::system::switchdegradation
