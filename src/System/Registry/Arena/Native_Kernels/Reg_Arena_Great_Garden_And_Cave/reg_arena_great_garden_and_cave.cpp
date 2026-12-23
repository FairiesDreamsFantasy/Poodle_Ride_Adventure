// SPDX-License-Identifier: GPL-3.0-or-later
#include "reg_arena_great_garden_and_cave.hpp"

namespace poodleride::system::regarenagarden {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraRegArGgcMetrics raw = ::pra_reg_ar_ggc_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_reg_ar_ggc_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_reg_ar_ggc_verify_invariants();
}

} // namespace poodleride::system::regarenagarden
