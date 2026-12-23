// SPDX-License-Identifier: GPL-3.0-or-later
#include "audio_orchestrator_bus_gain_matrix.hpp"

namespace poodleride::system::audio_orchestrator_bus_gain_matrix {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraAudBusMetrics raw = ::pra_aud_bus_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_aud_bus_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_aud_bus_verify_invariants();
}

} // namespace poodleride::system::audio_orchestrator_bus_gain_matrix
