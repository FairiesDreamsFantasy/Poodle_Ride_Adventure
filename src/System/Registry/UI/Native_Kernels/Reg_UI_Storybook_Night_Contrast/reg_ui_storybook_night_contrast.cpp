// SPDX-License-Identifier: GPL-3.0-or-later
#include "reg_ui_storybook_night_contrast.hpp"

namespace poodleride::system::reguistorybook {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraRegUiSbnMetrics raw = ::pra_reg_ui_sbn_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_reg_ui_sbn_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_reg_ui_sbn_verify_invariants();
}

} // namespace poodleride::system::reguistorybook
