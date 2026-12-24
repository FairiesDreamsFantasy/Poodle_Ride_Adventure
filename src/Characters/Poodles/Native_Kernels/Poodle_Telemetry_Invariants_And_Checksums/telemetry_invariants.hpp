/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_TELEMETRY_INVARIANTS_HPP
#define PRA_PDL_TELEMETRY_INVARIANTS_HPP

#include "telemetry_invariants.h"
#include <cstdint>
#include <span>

namespace pra::poodles::invariants {

class CraftInvariantSentinel final {
public:
    CraftInvariantSentinel();

    void ObserveFrame(const PraPdlCraftTelemetry &sample);
    [[nodiscard]] uint32_t LastFaultMask() const noexcept { return last_faults_; }
    [[nodiscard]] uint32_t LastDigest() const noexcept { return last_digest_; }
    [[nodiscard]] double GallopMeanMs() const noexcept { return gallop_stats_.mean; }
    [[nodiscard]] double GallopStddevMs() const noexcept;
    [[nodiscard]] bool HasDriftAlarm() const noexcept { return drift_alarm_; }

    static uint32_t Crc32cBytes(std::span<const uint8_t> bytes, uint32_t seed = 0u) noexcept;

private:
    PraPdlWelfordStats gallop_stats_{};
    PraPdlCusumDetector gallop_cusum_{};
    uint32_t last_faults_{PRA_PDL_FAULT_NONE};
    uint32_t last_digest_{0u};
    bool drift_alarm_{false};
};

} // namespace pra::poodles::invariants

#endif /* PRA_PDL_TELEMETRY_INVARIANTS_HPP */
