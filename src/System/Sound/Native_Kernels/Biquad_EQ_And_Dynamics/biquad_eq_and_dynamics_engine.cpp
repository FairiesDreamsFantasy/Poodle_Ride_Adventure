/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Biquad EQ & Dynamics Engine (C++20 Implementation)
 */

#include "biquad_eq_and_dynamics_engine.hpp"

#include <algorithm>
#include <cmath>

namespace pra::sound::dsp {

BiquadEqAndDynamicsEngine::BiquadEqAndDynamicsEngine(double sampleRateHz)
    : sampleRateHz_(std::clamp(sampleRateHz, 8000.0, 192000.0)),
      eqBank_{},
      compressor_{},
      dcLeft_{},
      dcRight_{},
      lufsMeter_{},
      peakLeft_(0.0),
      peakRight_(0.0) {
    pra_eq10_init(&eqBank_, sampleRateHz_);
    pra_dynamics_config_t defaultCfg{
        .threshold_db = -14.0,
        .ratio = 3.5,
        .knee_width_db = 6.0,
        .attack_ms = 4.5,
        .release_ms = 90.0,
        .makeup_gain_db = 0.0,
        .ceiling_db = -0.3,
    };
    pra_comp_init(&compressor_, sampleRateHz_, &defaultCfg);
    pra_dc_blocker_init(&dcLeft_, sampleRateHz_, 18.0);
    pra_dc_blocker_init(&dcRight_, sampleRateHz_, 18.0);
    pra_lufs_init(&lufsMeter_, sampleRateHz_);
}

void BiquadEqAndDynamicsEngine::setEqBand(std::uint32_t bandIndex, double gainDb, double q) {
    pra_eq10_set_band(&eqBank_, bandIndex, gainDb, q);
}

void BiquadEqAndDynamicsEngine::applyPresetFlat() {
    for (std::uint32_t i = 0; i < PRA_EQ_ISO_BAND_COUNT; ++i) {
        pra_eq10_set_band(&eqBank_, i, 0.0, 1.41421356237);
    }
}

void BiquadEqAndDynamicsEngine::applyPresetWarmHall() {
    static constexpr std::array<double, PRA_EQ_ISO_BAND_COUNT> kGains = {
        1.5, 2.0, 1.2, 0.4, -0.5, 0.0, 0.6, 1.0, 0.4, -0.8
    };
    for (std::uint32_t i = 0; i < PRA_EQ_ISO_BAND_COUNT; ++i) {
        pra_eq10_set_band(&eqBank_, i, kGains[i], 1.35);
    }
}

void BiquadEqAndDynamicsEngine::applyPresetClarityVoice() {
    static constexpr std::array<double, PRA_EQ_ISO_BAND_COUNT> kGains = {
        -3.5, -2.0, -0.5, 0.0, 0.8, 1.5, 2.5, 2.2, 1.0, -0.5
    };
    for (std::uint32_t i = 0; i < PRA_EQ_ISO_BAND_COUNT; ++i) {
        pra_eq10_set_band(&eqBank_, i, kGains[i], 1.41421356237);
    }
}

void BiquadEqAndDynamicsEngine::configureDynamics(const pra_dynamics_config_t& cfg) {
    pra_comp_init(&compressor_, sampleRateHz_, &cfg);
}

void BiquadEqAndDynamicsEngine::processStereoBlock(std::span<float> left,
                                                   std::span<float> right) {
    const std::size_t frames = std::min(left.size(), right.size());
    if (frames == 0u) return;

    for (std::size_t n = 0; n < frames; ++n) {
        left[n] = static_cast<float>(pra_dc_blocker_process(&dcLeft_, static_cast<double>(left[n])));
        right[n] = static_cast<float>(pra_dc_blocker_process(&dcRight_, static_cast<double>(right[n])));
    }

    pra_eq10_process_stereo(&eqBank_, left.data(), right.data(), frames);
    pra_comp_process_stereo(&compressor_, left.data(), right.data(), frames);
    pra_lufs_feed_stereo(&lufsMeter_, left.data(), right.data(), frames);

    for (std::size_t n = 0; n < frames; ++n) {
        peakLeft_ = std::max(peakLeft_, std::abs(static_cast<double>(left[n])));
        peakRight_ = std::max(peakRight_, std::abs(static_cast<double>(right[n])));
    }
}

std::vector<pra_bode_point_t>
BiquadEqAndDynamicsEngine::sampleBodeSweep(double fMinHz, double fMaxHz,
                                           std::size_t points) const {
    const std::size_t count = std::max<std::size_t>(points, 2u);
    const double lo = std::clamp(fMinHz, 10.0, sampleRateHz_ * 0.45);
    const double hi = std::clamp(fMaxHz, lo + 1.0, sampleRateHz_ * 0.49);
    const double logLo = std::log(lo);
    const double logHi = std::log(hi);

    std::vector<pra_bode_point_t> sweep;
    sweep.reserve(count);
    for (std::size_t i = 0; i < count; ++i) {
        const double t = static_cast<double>(i) / static_cast<double>(count - 1u);
        const double f = std::exp(logLo + (logHi - logLo) * t);
        pra_bode_point_t pt{};
        pra_eq10_bode_cascade(&eqBank_, f, &pt);
        sweep.push_back(pt);
    }
    return sweep;
}

MasteringTelemetry BiquadEqAndDynamicsEngine::telemetry() const noexcept {
    return MasteringTelemetry{
        .integratedLufs = pra_lufs_integrated(&lufsMeter_),
        .lastGainReductionDb = compressor_.last_gain_reduction_db,
        .peakLeftLinear = peakLeft_,
        .peakRightLinear = peakRight_,
    };
}

void BiquadEqAndDynamicsEngine::resetState() {
    for (std::uint32_t i = 0; i < PRA_EQ_ISO_BAND_COUNT; ++i) {
        pra_biquad_reset(&eqBank_.left[i]);
        pra_biquad_reset(&eqBank_.right[i]);
    }
    pra_dc_blocker_init(&dcLeft_, sampleRateHz_, 18.0);
    pra_dc_blocker_init(&dcRight_, sampleRateHz_, 18.0);
    pra_lufs_init(&lufsMeter_, sampleRateHz_);
    compressor_.env_db = -120.0;
    compressor_.last_gain_reduction_db = 0.0;
    peakLeft_ = 0.0;
    peakRight_ = 0.0;
}

} // namespace pra::sound::dsp
