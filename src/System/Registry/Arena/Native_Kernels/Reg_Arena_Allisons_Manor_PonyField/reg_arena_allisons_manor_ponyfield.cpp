// SPDX-License-Identifier: GPL-3.0-or-later
#include "reg_arena_allisons_manor_ponyfield.hpp"

namespace poodleride::system::regarenaallisons {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraRegArAlnMetrics raw = ::pra_reg_ar_aln_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_reg_ar_aln_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_reg_ar_aln_verify_invariants();
}

} // namespace poodleride::system::regarenaallisons
