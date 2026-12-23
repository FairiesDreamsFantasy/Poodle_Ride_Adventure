// SPDX-License-Identifier: GPL-3.0-or-later
#include "homebrew_and_modded_console_pass.hpp"

namespace poodleride::system::homebrewconsole {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraSecHbMetrics raw = ::pra_sec_hb_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_sec_hb_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_sec_hb_verify_invariants();
}

} // namespace poodleride::system::homebrewconsole
