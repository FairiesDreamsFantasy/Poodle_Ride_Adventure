/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "telemetry_invariants.hpp"

namespace pra::poodles::invariants {

CraftInvariantSentinel::CraftInvariantSentinel() {
    pra_pdl_inv_welford_init(&gallop_stats_);
    pra_pdl_inv_cusum_init(&gallop_cusum_, PRA_PDL_INV_GALLOP_A_MS, 0.25, 2.0);
}

void CraftInvariantSentinel::ObserveFrame(const PraPdlCraftTelemetry &sample) {
    last_faults_ = pra_pdl_inv_audit_telemetry(&sample);
    last_digest_ = pra_pdl_inv_telemetry_digest(&sample);
    pra_pdl_inv_welford_push(&gallop_stats_, sample.gallop_a_ms);
    if (pra_pdl_inv_cusum_update(&gallop_cusum_, sample.gallop_a_ms)) {
        drift_alarm_ = true;
    }
}

double CraftInvariantSentinel::GallopStddevMs() const noexcept {
    return pra_pdl_inv_welford_stddev(&gallop_stats_);
}

uint32_t CraftInvariantSentinel::Crc32cBytes(std::span<const uint8_t> bytes, uint32_t seed) noexcept {
    return pra_pdl_inv_crc32c(seed, bytes.data(), bytes.size());
}

} // namespace pra::poodles::invariants
