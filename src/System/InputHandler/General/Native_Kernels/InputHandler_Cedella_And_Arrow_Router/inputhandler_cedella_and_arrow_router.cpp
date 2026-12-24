// SPDX-License-Identifier: GPL-3.0-or-later
#include "inputhandler_cedella_and_arrow_router.hpp"

namespace poodleride::system::inputhandler_cedella_and_arrow_router {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraInhGenMetrics raw = ::pra_inh_gen_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_inh_gen_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_inh_gen_verify_invariants();
}

} // namespace poodleride::system::inputhandler_cedella_and_arrow_router
