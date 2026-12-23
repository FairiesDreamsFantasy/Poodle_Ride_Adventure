// SPDX-License-Identifier: GPL-3.0-or-later
#include "gemini_smartarenas_generator_seeding.hpp"

namespace poodleride::system::gemini_smartarenas_generator_seeding {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraGaiSa2Metrics raw = ::pra_gai_sa2_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_gai_sa2_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_gai_sa2_verify_invariants();
}

} // namespace poodleride::system::gemini_smartarenas_generator_seeding
