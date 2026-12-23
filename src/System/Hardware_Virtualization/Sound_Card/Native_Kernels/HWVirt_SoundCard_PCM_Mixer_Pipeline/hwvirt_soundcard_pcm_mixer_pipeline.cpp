// SPDX-License-Identifier: GPL-3.0-or-later
#include "hwvirt_soundcard_pcm_mixer_pipeline.hpp"

namespace poodleride::system::hwvirt_soundcard_pcm_mixer_pipeline {

KernelSnapshot Engine::evaluate(double alpha, double beta, double gamma) noexcept {
    const PraHwvSndMetrics raw = ::pra_hwv_snd_evaluate(alpha, beta, gamma);
    return KernelSnapshot{
        raw.primary_score,
        raw.damped_response,
        raw.normalized_margin,
        raw.signature_hash,
        raw.compliant,
    };
}

double Engine::meanEnergy(const std::array<double, 4> &samples, double weight) noexcept {
    return ::pra_hwv_snd_accum_window(samples.data(), static_cast<std::uint32_t>(samples.size()), weight);
}

bool Engine::verifyAll() noexcept {
    return ::pra_hwv_snd_verify_invariants();
}

} // namespace poodleride::system::hwvirt_soundcard_pcm_mixer_pipeline
