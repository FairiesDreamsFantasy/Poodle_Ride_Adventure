// SPDX-License-Identifier: GPL-3.0-or-later
#include "inventory_ui_mode_arrow_lock.hpp"

namespace poodleride::system::inventoryarrowlock {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraUiInvArrMetrics raw = ::pra_ui_inv_arr_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_ui_inv_arr_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_ui_inv_arr_verify_invariants();
}

} // namespace poodleride::system::inventoryarrowlock
