// SPDX-License-Identifier: GPL-3.0-or-later
#include "items_wall_decor_mount_parallax.hpp"

namespace poodleride::system::items_wall_decor_mount_parallax {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraItmWdrMetrics raw = ::pra_itm_wdr_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_itm_wdr_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_itm_wdr_verify_invariants();
}

} // namespace poodleride::system::items_wall_decor_mount_parallax
