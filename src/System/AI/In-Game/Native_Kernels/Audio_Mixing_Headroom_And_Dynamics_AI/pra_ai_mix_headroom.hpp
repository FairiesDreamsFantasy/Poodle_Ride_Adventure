/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Audio Mixing Headroom & Dynamics AI (C++20 Header)
 */
#ifndef PRA_AI_MIX_HEADROOM_HPP
#define PRA_AI_MIX_HEADROOM_HPP

#include <array>
#include <cstddef>
#include <cstdint>
#include <span>

namespace pra::ai::mix {

constexpr std::size_t kBusCount = 5u;
constexpr double kCeilingDbfs = -1.0;
constexpr double kAbigayYipGain = 0.5125;
constexpr double kPettingGainPrimary = 1.040;
constexpr double kPettingGainAbigail = 1.050;

enum class BusId : std::size_t {
    TtsSpeech = 0,
    CraftedVocal = 1,
    FoleyLanding = 2,
    AmbientReverb = 3,
    BabylonianRaw = 4
};

struct MixFrameReport {
    std::array<double, kBusCount> bus_input_rms{};
    std::array<double, kBusCount> bus_gain_out{};
    double crafted_reverb_send{0.0};
    double babylonian_reverb_send{0.0};
    double summed_peak_linear{0.0};
    double limiter_gain_reduction_db{0.0};
    double momentary_lufs{-70.0};
    double crest_factor_db{0.0};
    bool babylonian_isolated{true};
};

class HeadroomDynamicsEngine {
public:
    HeadroomDynamicsEngine(
        double threshold_db = -3.0,
        double ceiling_db = kCeilingDbfs,
        double ratio = 12.0,
        double knee_width_db = 4.0,
        double attack_ms = 0.5,
        double release_ms = 65.0,
        double sample_rate_hz = 48000.0
    ) noexcept;

    [[nodiscard]] static double linear_to_db(double linear) noexcept;
    [[nodiscard]] static double db_to_linear(double db) noexcept;
    [[nodiscard]] static double soft_knee_gain_db(
        double input_db,
        double threshold_db,
        double ratio,
        double knee_width_db
    ) noexcept;
    [[nodiscard]] static double momentary_lufs(std::span<const double> samples) noexcept;
    [[nodiscard]] static double crest_factor_db(std::span<const double> samples) noexcept;
    [[nodiscard]] static double bus_duck_gain(
        BusId bus,
        double tts_activity,
        double crafted_vocal_activity,
        double foley_activity
    ) noexcept;

    double process_sample(double sample) noexcept;
    [[nodiscard]] MixFrameReport evaluate_mix_frame(
        const std::array<double, kBusCount>& bus_rms,
        bool active_char_is_babylonian,
        double requested_reverb_send
    ) noexcept;

private:
    double threshold_db_;
    double ceiling_db_;
    double ratio_;
    double knee_width_db_;
    double attack_ms_;
    double release_ms_;
    double sample_rate_hz_;
    double env_linear_{0.0};
};

}  // namespace pra::ai::mix

#endif  // PRA_AI_MIX_HEADROOM_HPP
