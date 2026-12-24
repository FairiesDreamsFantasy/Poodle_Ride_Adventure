// SPDX-License-Identifier: GPL-3.0-or-later
#include "components_animal_selection_card_geometry.hpp"

namespace poodleride::system::components_animal_selection_card_geometry {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraCmpAnsMetrics raw = ::pra_cmp_ans_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_cmp_ans_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_cmp_ans_verify_invariants();
}

} // namespace poodleride::system::components_animal_selection_card_geometry
