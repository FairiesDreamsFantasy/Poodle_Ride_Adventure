// SPDX-License-Identifier: GPL-3.0-or-later
#include "maintenance_updates_version_ping_audit.hpp"

namespace poodleride::system::maintenance_updates_version_ping_audit {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraMntUpdMetrics raw = ::pra_mnt_upd_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_mnt_upd_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_mnt_upd_verify_invariants();
}

} // namespace poodleride::system::maintenance_updates_version_ping_audit
