// SPDX-License-Identifier: GPL-3.0-or-later
#include "ai_category_ui_mount_and_rider_selector.hpp"

namespace poodleride::system::ai_category_ui_mount_and_rider_selector {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraAicUisMetrics raw = ::pra_aic_uis_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_aic_uis_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_aic_uis_verify_invariants();
}

} // namespace poodleride::system::ai_category_ui_mount_and_rider_selector
