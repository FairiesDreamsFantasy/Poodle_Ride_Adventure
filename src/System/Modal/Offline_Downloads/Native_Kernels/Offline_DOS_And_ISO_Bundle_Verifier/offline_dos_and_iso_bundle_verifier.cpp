// SPDX-License-Identifier: GPL-3.0-or-later
#include "offline_dos_and_iso_bundle_verifier.hpp"

namespace poodleride::system::offlineisobundle {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraModOffIsoMetrics raw = ::pra_mod_off_iso_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_mod_off_iso_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_mod_off_iso_verify_invariants();
}

} // namespace poodleride::system::offlineisobundle
