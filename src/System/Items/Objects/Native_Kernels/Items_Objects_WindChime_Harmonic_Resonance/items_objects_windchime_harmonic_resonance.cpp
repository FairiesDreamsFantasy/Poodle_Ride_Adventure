// SPDX-License-Identifier: GPL-3.0-or-later
#include "items_objects_windchime_harmonic_resonance.hpp"

namespace poodleride::system::items_objects_windchime_harmonic_resonance {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraItmWchMetrics raw = ::pra_itm_wch_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_itm_wch_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_itm_wch_verify_invariants();
}

} // namespace poodleride::system::items_objects_windchime_harmonic_resonance
