// SPDX-License-Identifier: GPL-3.0-or-later
#include "state_indexeddb_snapshot_compaction.hpp"

namespace poodleride::system::state_indexeddb_snapshot_compaction {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraSttCmpMetrics raw = ::pra_stt_cmp_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_stt_cmp_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_stt_cmp_verify_invariants();
}

} // namespace poodleride::system::state_indexeddb_snapshot_compaction
