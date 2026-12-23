// SPDX-License-Identifier: GPL-3.0-or-later
#include "mount_sticky_mobile_bottom_bar.hpp"

namespace poodleride::system::mountstickybar {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraUiMntBarMetrics raw = ::pra_ui_mnt_bar_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_ui_mnt_bar_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_ui_mnt_bar_verify_invariants();
}

} // namespace poodleride::system::mountstickybar
