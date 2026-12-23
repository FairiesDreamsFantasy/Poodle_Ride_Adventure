// SPDX-License-Identifier: GPL-3.0-or-later
#include "reg_ui_hud_crafted_dark_cozy_themes.hpp"

namespace poodleride::system::reguihudthemes {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraRegUiHudMetrics raw = ::pra_reg_ui_hud_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_reg_ui_hud_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_reg_ui_hud_verify_invariants();
}

} // namespace poodleride::system::reguihudthemes
