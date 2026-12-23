// SPDX-License-Identifier: GPL-3.0-or-later
#include "hardwareoptimization_adaptive_frame_pacer.hpp"

namespace poodleride::system::hardwareoptimization_adaptive_frame_pacer {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraHwoGenMetrics raw = ::pra_hwo_gen_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_hwo_gen_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_hwo_gen_verify_invariants();
}

} // namespace poodleride::system::hardwareoptimization_adaptive_frame_pacer
