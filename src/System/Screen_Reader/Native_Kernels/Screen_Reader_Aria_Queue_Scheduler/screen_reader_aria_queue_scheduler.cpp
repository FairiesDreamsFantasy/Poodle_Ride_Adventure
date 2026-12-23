// SPDX-License-Identifier: GPL-3.0-or-later
#include "screen_reader_aria_queue_scheduler.hpp"

namespace poodleride::system::screen_reader_aria_queue_scheduler {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraScrTtsMetrics raw = ::pra_scr_tts_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_scr_tts_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_scr_tts_verify_invariants();
}

} // namespace poodleride::system::screen_reader_aria_queue_scheduler
