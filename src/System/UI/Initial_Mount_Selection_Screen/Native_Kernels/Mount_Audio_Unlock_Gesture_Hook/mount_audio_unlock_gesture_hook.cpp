// SPDX-License-Identifier: GPL-3.0-or-later
#include "mount_audio_unlock_gesture_hook.hpp"

namespace poodleride::system::mountaudiounlock {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraUiMntAudMetrics raw = ::pra_ui_mnt_aud_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_ui_mnt_aud_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_ui_mnt_aud_verify_invariants();
}

} // namespace poodleride::system::mountaudiounlock
