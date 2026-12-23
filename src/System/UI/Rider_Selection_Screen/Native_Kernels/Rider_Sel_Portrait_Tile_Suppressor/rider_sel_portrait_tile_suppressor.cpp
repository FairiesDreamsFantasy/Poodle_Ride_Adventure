// SPDX-License-Identifier: GPL-3.0-or-later
#include "rider_sel_portrait_tile_suppressor.hpp"

namespace poodleride::system::riderseltile {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraUiRsTilMetrics raw = ::pra_ui_rs_til_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_ui_rs_til_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_ui_rs_til_verify_invariants();
}

} // namespace poodleride::system::riderseltile
