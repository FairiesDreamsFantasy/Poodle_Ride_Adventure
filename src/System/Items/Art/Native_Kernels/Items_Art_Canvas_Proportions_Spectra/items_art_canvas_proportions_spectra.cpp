// SPDX-License-Identifier: GPL-3.0-or-later
#include "items_art_canvas_proportions_spectra.hpp"

namespace poodleride::system::items_art_canvas_proportions_spectra {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraItmArtMetrics raw = ::pra_itm_art_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_itm_art_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_itm_art_verify_invariants();
}

} // namespace poodleride::system::items_art_canvas_proportions_spectra
