// SPDX-License-Identifier: GPL-3.0-or-later
#include "visuals_engine_spherical_projection_solver.hpp"

namespace poodleride::system::visuals_engine_spherical_projection_solver {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraVisEn2Metrics raw = ::pra_vis_en2_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_vis_en2_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_vis_en2_verify_invariants();
}

} // namespace poodleride::system::visuals_engine_spherical_projection_solver
