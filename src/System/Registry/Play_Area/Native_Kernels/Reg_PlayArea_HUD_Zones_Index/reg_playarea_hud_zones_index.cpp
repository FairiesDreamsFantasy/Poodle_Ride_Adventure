// SPDX-License-Identifier: GPL-3.0-or-later
#include "reg_playarea_hud_zones_index.hpp"

namespace poodleride::system::regplayareazones {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraRegPaZMetrics raw = ::pra_reg_pa_z_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_reg_pa_z_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_reg_pa_z_verify_invariants();
}

} // namespace poodleride::system::regplayareazones
