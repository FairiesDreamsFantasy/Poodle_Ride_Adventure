// SPDX-License-Identifier: GPL-3.0-or-later
#include "theme_dark_circadian_night_wellness_16_03.hpp"

namespace poodleride::system::theme_dark_circadian_night_wellness_16_03 {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraThmDrkMetrics raw = ::pra_thm_drk_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_thm_drk_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_thm_drk_verify_invariants();
}

} // namespace poodleride::system::theme_dark_circadian_night_wellness_16_03
