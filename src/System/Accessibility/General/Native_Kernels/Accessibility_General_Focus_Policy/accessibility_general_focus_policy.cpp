// SPDX-License-Identifier: GPL-3.0-or-later
#include "accessibility_general_focus_policy.hpp"

namespace poodleride::system::accessibility_general_focus_policy {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraAccGenMetrics raw = ::pra_acc_gen_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_acc_gen_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_acc_gen_verify_invariants();
}

} // namespace poodleride::system::accessibility_general_focus_policy
