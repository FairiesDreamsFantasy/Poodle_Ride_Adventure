// SPDX-License-Identifier: GPL-3.0-or-later
#include "storybook_theme_and_night_wellness_arbiter.hpp"

namespace poodleride::system::themeswitcherarbit {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraModThmMetrics raw = ::pra_mod_thm_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_mod_thm_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_mod_thm_verify_invariants();
}

} // namespace poodleride::system::themeswitcherarbit
