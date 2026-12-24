// SPDX-License-Identifier: GPL-3.0-or-later
#include "integrity_firmware_zero_fallback_gate.hpp"

namespace poodleride::system::integrity_firmware_zero_fallback_gate {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraIntFwsMetrics raw = ::pra_int_fws_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_int_fws_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_int_fws_verify_invariants();
}

} // namespace poodleride::system::integrity_firmware_zero_fallback_gate
