// SPDX-License-Identifier: GPL-3.0-or-later
#include "reg_sound_dynamic_echo_120_150.hpp"

namespace poodleride::system::regsoundecho {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraRegSndEchMetrics raw = ::pra_reg_snd_ech_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_reg_snd_ech_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_reg_snd_ech_verify_invariants();
}

} // namespace poodleride::system::regsoundecho
