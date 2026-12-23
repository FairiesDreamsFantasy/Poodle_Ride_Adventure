// SPDX-License-Identifier: GPL-3.0-or-later
#include "tts_screenreader_aria_polite_queue.hpp"

namespace poodleride::system::tts_screenreader_aria_polite_queue {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraTtsScrMetrics raw = ::pra_tts_scr_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_tts_scr_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_tts_scr_verify_invariants();
}

} // namespace poodleride::system::tts_screenreader_aria_polite_queue
