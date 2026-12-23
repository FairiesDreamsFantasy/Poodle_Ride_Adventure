// SPDX-License-Identifier: GPL-3.0-or-later
#include "ai_category_building_blocks_classifier.hpp"

namespace poodleride::system::ai_category_building_blocks_classifier {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraAicBblMetrics raw = ::pra_aic_bbl_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_aic_bbl_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_aic_bbl_verify_invariants();
}

} // namespace poodleride::system::ai_category_building_blocks_classifier
