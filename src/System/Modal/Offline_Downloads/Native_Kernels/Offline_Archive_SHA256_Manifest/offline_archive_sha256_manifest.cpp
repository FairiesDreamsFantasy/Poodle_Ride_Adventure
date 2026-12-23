// SPDX-License-Identifier: GPL-3.0-or-later
#include "offline_archive_sha256_manifest.hpp"

namespace poodleride::system::offlineshamanifest {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraModOffShaMetrics raw = ::pra_mod_off_sha_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_mod_off_sha_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_mod_off_sha_verify_invariants();
}

} // namespace poodleride::system::offlineshamanifest
