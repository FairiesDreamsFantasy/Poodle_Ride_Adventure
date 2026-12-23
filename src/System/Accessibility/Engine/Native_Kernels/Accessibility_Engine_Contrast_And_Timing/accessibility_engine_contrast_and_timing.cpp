// SPDX-License-Identifier: GPL-3.0-or-later
#include "accessibility_engine_contrast_and_timing.hpp"

namespace poodleride::system::accessibility_engine_contrast_and_timing {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraAccEngMetrics raw = ::pra_acc_eng_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_acc_eng_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_acc_eng_verify_invariants();
}

} // namespace poodleride::system::accessibility_engine_contrast_and_timing
