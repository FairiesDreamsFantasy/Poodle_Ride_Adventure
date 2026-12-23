// SPDX-License-Identifier: GPL-3.0-or-later
#include "reg_sound_gallop_400_300_nyhabinghi.hpp"

namespace poodleride::system::regsoundgallop {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraRegSndGalMetrics raw = ::pra_reg_snd_gal_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_reg_snd_gal_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_reg_snd_gal_verify_invariants();
}

} // namespace poodleride::system::regsoundgallop
