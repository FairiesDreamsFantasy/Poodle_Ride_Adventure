/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Geometry-Driven Eyring-Norris-Knudsen Reverb Engine (C++20 Header)
 */

#ifndef PRA_EYRING_NORRIS_REVERB_ENGINE_HPP
#define PRA_EYRING_NORRIS_REVERB_ENGINE_HPP

#include <array>
#include <cstddef>
#include <cstdint>
#include <vector>

namespace pra::sound::reverb {

constexpr double kSpeedOfSoundMs = 343.2;
constexpr double kFeetToMeters = 0.3048;
constexpr double kMaxBiboFeedback = 0.96;

enum class AcousticEnclosure : std::uint8_t {
    IndoorRoom = 0,
    OpenPorch = 1,
    Archway = 2,
    MeditationHall = 3,
    OutdoorCourtyard = 4
};

struct RoomCavity {
    double widthFt{40.0};
    double lengthFt{40.0};
    double ceilingFt{14.0};
    double floorAlpha{0.08};
    double ceilingAlpha{0.12};
    double wallAlpha{0.10};
    double temperatureC{21.0};
    double relativeHumidityPct{48.0};
    double listenerDistanceM{2.5};
    AcousticEnclosure enclosure{AcousticEnclosure::IndoorRoom};
};

struct EarlyReflectionTap {
    double delaySec{0.0};
    double gain{0.0};
    double pan{0.0};
};

struct DerivedReverbProfile {
    double volumeM3{0.0};
    double surfaceAreaM2{0.0};
    double meanAbsorption{0.0};
    double airAttenuationM{0.0};
    double rt60Sec{0.0};
    double roomConstantM2{0.0};
    double criticalDistanceM{0.0};
    double wetGain{0.0};
    double dryGain{1.0};
    double preDelaySec{0.0};
    double schroederFeedback{0.0};
    double hfDampingHz{8000.0};
    bool bypassDryZone{false};
    std::array<EarlyReflectionTap, 6> earlyTaps{};
};

class EyringNorrisReverbEngine {
public:
    explicit EyringNorrisReverbEngine(double sampleRateHz = 48000.0);

    static double iso9613AirAbsorptionM(double freqHz, double tempC, double rhPct) noexcept;
    static DerivedReverbProfile deriveProfile(const RoomCavity& cavity, double sampleRateHz) noexcept;

    void configure(const DerivedReverbProfile& profile) noexcept;
    void reset() noexcept;
    void processStereo(
        const float* inLeft,
        const float* inRight,
        float* outLeft,
        float* outRight,
        std::size_t frames
    ) noexcept;

    [[nodiscard]] bool isBypassed() const noexcept;
    [[nodiscard]] double sampleRate() const noexcept;

private:
    struct CombChannel {
        std::vector<float> buf;
        std::size_t idx{0};
        float feedback{0.0f};
        float damp{0.25f};
        float lpState{0.0f};
        float tick(float x) noexcept;
    };

    struct AllpassChannel {
        std::vector<float> buf;
        std::size_t idx{0};
        float feedback{0.5f};
        float tick(float x) noexcept;
    };

    static float sanitizeSample(float v) noexcept;

    double sampleRateHz_{48000.0};
    std::array<CombChannel, 4> combsL_{};
    std::array<CombChannel, 4> combsR_{};
    std::array<AllpassChannel, 2> allpassL_{};
    std::array<AllpassChannel, 2> allpassR_{};
    float wetGain_{0.0f};
    float dryGain_{1.0f};
    bool bypassed_{true};
};

} // namespace pra::sound::reverb

#endif // PRA_EYRING_NORRIS_REVERB_ENGINE_HPP
