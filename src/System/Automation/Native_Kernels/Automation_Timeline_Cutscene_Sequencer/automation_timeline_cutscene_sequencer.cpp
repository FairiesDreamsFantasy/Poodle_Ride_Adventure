// SPDX-License-Identifier: GPL-3.0-or-later
#include "automation_timeline_cutscene_sequencer.hpp"

namespace poodleride::system::automation_timeline_cutscene_sequencer {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraAutSeqMetrics raw = ::pra_aut_seq_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_aut_seq_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_aut_seq_verify_invariants();
}

} // namespace poodleride::system::automation_timeline_cutscene_sequencer
