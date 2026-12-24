/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Audio Mixing Headroom & Dynamics AI (C++20)
 */
#include "pra_ai_mix_headroom.hpp"

#include <algorithm>
#include <cmath>

namespace pra::ai::mix {

HeadroomDynamicsEngine::HeadroomDynamicsEngine(
    double threshold_db,
    double ceiling_db,
    double ratio,
    double knee_width_db,
    double attack_ms,
    double release_ms,
    double sample_rate_hz
) noexcept
    : threshold_db_(threshold_db),
      ceiling_db_(ceiling_db),
      ratio_(std::max(1.0, ratio)),
      knee_width_db_(std::max(0.0, knee_width_db)),
      attack_ms_(std::max(0.05, attack_ms)),
      release_ms_(std::max(1.0, release_ms)),
      sample_rate_hz_(sample_rate_hz < 8000.0 ? 48000.0 : sample_rate_hz) {}

double HeadroomDynamicsEngine::linear_to_db(double linear) noexcept {
    const double mag = std::abs(linear);
    return (mag < 1e-12) ? -240.0 : 20.0 * std::log10(mag);
}

double HeadroomDynamicsEngine::db_to_linear(double db) noexcept {
    return (db <= -240.0) ? 0.0 : std::pow(10.0, db / 20.0);
}

double HeadroomDynamicsEngine::soft_knee_gain_db(
    double input_db,
    double threshold_db,
    double ratio,
    double knee_width_db
) noexcept {
    const double safe_ratio = std::max(1.0, ratio);
    const double safe_knee = std::max(0.0, knee_width_db);
    const double overshoot = input_db - threshold_db;
    const double half_knee = 0.5 * safe_knee;

    if (2.0 * overshoot <= -safe_knee) {
        return 0.0;
    }
    if (2.0 * std::abs(overshoot) < safe_knee && safe_knee > 1e-9) {
        const double term = overshoot + half_knee;
        const double comp = input_db + ((1.0 / safe_ratio) - 1.0) * (term * term) / (2.0 * safe_knee);
        return comp - input_db;
    }
    return (threshold_db + overshoot / safe_ratio) - input_db;
}

double HeadroomDynamicsEngine::process_sample(double sample) noexcept {
    const double abs_in = std::abs(sample);
    const double attack_coeff = std::exp(-1000.0 / (attack_ms_ * sample_rate_hz_));
    const double release_coeff = std::exp(-1000.0 / (release_ms_ * sample_rate_hz_));
    if (abs_in > env_linear_) {
        env_linear_ = attack_coeff * env_linear_ + (1.0 - attack_coeff) * abs_in;
    } else {
        env_linear_ = release_coeff * env_linear_ + (1.0 - release_coeff) * abs_in;
    }
    const double env_db = linear_to_db(env_linear_);
    const double gr_db = soft_knee_gain_db(env_db, threshold_db_, ratio_, knee_width_db_);
    double out = sample * db_to_linear(gr_db);
    const double ceil_lin = db_to_linear(ceiling_db_);
    return std::clamp(out, -ceil_lin, ceil_lin);
}

double HeadroomDynamicsEngine::momentary_lufs(std::span<const double> samples) noexcept {
    if (samples.empty()) return -70.0;
    double sum_sq = 0.0;
    for (double s : samples) sum_sq += s * s;
    const double mean_sq = sum_sq / static_cast<double>(samples.size());
    if (mean_sq <= 1e-12) return -70.0;
    return std::clamp(-0.691 + 10.0 * std::log10(mean_sq), -70.0, 0.0);
}

double HeadroomDynamicsEngine::crest_factor_db(std::span<const double> samples) noexcept {
    if (samples.empty()) return 0.0;
    double peak = 0.0, sum_sq = 0.0;
    for (double s : samples) {
        const double a = std::abs(s);
        peak = std::max(peak, a);
        sum_sq += a * a;
    }
    const double rms = std::sqrt(sum_sq / static_cast<double>(samples.size()));
    return (rms <= 1e-12 || peak <= 1e-12) ? 0.0 : 20.0 * std::log10(peak / rms);
}

double HeadroomDynamicsEngine::bus_duck_gain(
    BusId bus,
    double tts_activity,
    double crafted_vocal_activity,
    double foley_activity
) noexcept {
    const double tts = std::clamp(tts_activity, 0.0, 1.0);
    const double voc = std::clamp(crafted_vocal_activity, 0.0, 1.0);
    const double fol = std::clamp(foley_activity, 0.0, 1.0);
    switch (bus) {
        case BusId::TtsSpeech:     return 1.0;
        case BusId::CraftedVocal:  return db_to_linear(-3.0 * tts);
        case BusId::FoleyLanding:  return db_to_linear(-7.0 * tts - 2.5 * voc);
        case BusId::AmbientReverb: return db_to_linear(-10.0 * tts - 4.0 * voc - 1.5 * fol);
        case BusId::BabylonianRaw: return db_to_linear(-12.0 * tts - 3.0 * voc);
    }
    return 0.0;
}

MixFrameReport HeadroomDynamicsEngine::evaluate_mix_frame(
    const std::array<double, kBusCount>& bus_rms,
    bool active_char_is_babylonian,
    double requested_reverb_send
) noexcept {
    MixFrameReport rep{};
    const double tts_act = std::clamp(bus_rms[0] * 2.5, 0.0, 1.0);
    const double voc_act = std::clamp(bus_rms[1] * 2.0, 0.0, 1.0);
    const double fol_act = std::clamp(bus_rms[2] * 2.0, 0.0, 1.0);

    double energy_sum = 0.0;
    double peak_sum = 0.0;
    for (std::size_t b = 0; b < kBusCount; ++b) {
        const double in_rms = std::max(0.0, bus_rms[b]);
        rep.bus_input_rms[b] = in_rms;
        double gain = bus_duck_gain(static_cast<BusId>(b), tts_act, voc_act, fol_act);
        if (b == static_cast<std::size_t>(BusId::BabylonianRaw) && !active_char_is_babylonian) gain = 0.0;
        if (b == static_cast<std::size_t>(BusId::CraftedVocal) && active_char_is_babylonian) gain = 0.0;
        rep.bus_gain_out[b] = gain;
        const double scaled = in_rms * gain;
        energy_sum += scaled * scaled;
        peak_sum += scaled * 1.4142135623730951;
    }

    const double clamped_send = std::clamp(requested_reverb_send, 0.0, 1.0);
    rep.crafted_reverb_send = active_char_is_babylonian ? 0.0 : clamped_send;
    rep.babylonian_reverb_send = 0.0;
    rep.babylonian_isolated = true;

    const double rms_total = std::sqrt(energy_sum);
    rep.momentary_lufs = (energy_sum > 1e-12) ? std::clamp(-0.691 + 10.0 * std::log10(energy_sum), -70.0, 0.0) : -70.0;
    rep.crest_factor_db = (rms_total > 1e-12 && peak_sum > 1e-12) ? 20.0 * std::log10(peak_sum / rms_total) : 0.0;
    rep.limiter_gain_reduction_db = soft_knee_gain_db(linear_to_db(peak_sum), threshold_db_, ratio_, knee_width_db_);
    rep.summed_peak_linear = process_sample(peak_sum);
    return rep;
}

}  // namespace pra::ai::mix
