// SPDX-License-Identifier: GPL-3.0-or-later
#include "levels_level0_rasta_manor_anchor.hpp"

namespace poodleride::system::levels_level0_rasta_manor_anchor {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraLvlLv0Metrics raw = ::pra_lvl_lv0_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_lvl_lv0_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_lvl_lv0_verify_invariants();
}

} // namespace poodleride::system::levels_level0_rasta_manor_anchor
