// SPDX-License-Identifier: GPL-3.0-or-later
#include "visuals_animations_dotmatrix_dither_quantizer.hpp"

namespace poodleride::system::visuals_animations_dotmatrix_dither_quantizer {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraVisAn2Metrics raw = ::pra_vis_an2_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_vis_an2_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_vis_an2_verify_invariants();
}

} // namespace poodleride::system::visuals_animations_dotmatrix_dither_quantizer
