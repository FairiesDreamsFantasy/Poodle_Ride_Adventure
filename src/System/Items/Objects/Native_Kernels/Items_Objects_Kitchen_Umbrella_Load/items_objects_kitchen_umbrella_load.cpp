// SPDX-License-Identifier: GPL-3.0-or-later
#include "items_objects_kitchen_umbrella_load.hpp"

namespace poodleride::system::items_objects_kitchen_umbrella_load {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraItmKitMetrics raw = ::pra_itm_kit_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_itm_kit_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_itm_kit_verify_invariants();
}

} // namespace poodleride::system::items_objects_kitchen_umbrella_load
