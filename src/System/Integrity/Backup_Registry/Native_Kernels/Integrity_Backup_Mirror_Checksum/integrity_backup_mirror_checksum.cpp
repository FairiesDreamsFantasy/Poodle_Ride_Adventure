// SPDX-License-Identifier: GPL-3.0-or-later
#include "integrity_backup_mirror_checksum.hpp"

namespace poodleride::system::integrity_backup_mirror_checksum {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraIntBakMetrics raw = ::pra_int_bak_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_int_bak_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_int_bak_verify_invariants();
}

} // namespace poodleride::system::integrity_backup_mirror_checksum
