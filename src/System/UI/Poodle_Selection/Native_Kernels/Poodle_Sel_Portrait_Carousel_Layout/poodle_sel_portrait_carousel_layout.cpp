// SPDX-License-Identifier: GPL-3.0-or-later
#include "poodle_sel_portrait_carousel_layout.hpp"

namespace poodleride::system::poodleselcarousel {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraUiPsCarMetrics raw = ::pra_ui_ps_car_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_ui_ps_car_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_ui_ps_car_verify_invariants();
}

} // namespace poodleride::system::poodleselcarousel
