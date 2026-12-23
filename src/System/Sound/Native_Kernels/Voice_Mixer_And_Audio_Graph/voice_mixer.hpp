/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Deterministic 32-Bus Audio Mixer & Graph Kernel (C++20 Header)
 */
#pragma once

#include <array>
#include <cstdint>
#include <utility>
#include <vector>

namespace pra::sound::mixer {

inline constexpr int kMaxBuses = 32;
inline constexpr int kMaxVoices = 64;

enum class BusId : int {
    Master = 0,
    PoodleVocals = 1,
    Hoofsteps = 2,
    JumpLandings = 3,
    EnvironmentReverb = 4,
    Ambience = 5,
    Bgm = 6,
    UiTts = 7,
    BabylonianIsolated = 8
};

struct SmoothParam {
    double current = 0.0;
    double target = 0.0;
    double coeff = 1.0;
    double minVal = 0.0;
    double maxVal = 1.0;

    void init(double initial, double timeSec, double sampleRate, double lo, double hi) noexcept;
    void setTarget(double value) noexcept;
    double step() noexcept;
};

struct BusSend {
    int targetBus = 0;
    double gain = 0.0;
    bool preFader = false;
};

struct BusMeter {
    double peakL = 0.0;
    double peakR = 0.0;
    double rmsSqL = 0.0;
    double rmsSqR = 0.0;
    double attackCoeff = 0.1;
    double releaseCoeff = 0.01;
    std::uint64_t clipSamples = 0;

    void update(double l, double r) noexcept;
    [[nodiscard]] std::pair<double, double> peakDb() const noexcept;
    [[nodiscard]] std::pair<double, double> rmsDb() const noexcept;
};

struct BusNode {
    bool active = false;
    bool muted = false;
    bool solo = false;
    int parentBus = -1;
    bool softClipEnabled = false;
    double softClipDrive = 1.5;
    SmoothParam faderGain;
    SmoothParam pan;
    std::vector<BusSend> sends;
    BusMeter meter;
    double accumL = 0.0;
    double accumR = 0.0;
    double outL = 0.0;
    double outR = 0.0;
};

struct VoiceSlot {
    std::uint32_t voiceId = 0;
    bool active = false;
    int busId = 0;
    int priority = 0;
    double ageSec = 0.0;
    double rmsLevel = 0.0;
    bool isProtectedCrafted = false;
};

[[nodiscard]] double sanitize(double x) noexcept;
[[nodiscard]] double dbToLinear(double db) noexcept;
[[nodiscard]] double linearToDb(double lin) noexcept;
[[nodiscard]] double timeConstantCoeff(double timeSec, double sampleRate) noexcept;
[[nodiscard]] std::pair<double, double> equalPowerPan(double pan) noexcept;
[[nodiscard]] std::pair<double, double> equalPowerCrossfade(double xfade) noexcept;
[[nodiscard]] double softClipTanh(double x, double drive) noexcept;

class AudioGraphMixer {
public:
    explicit AudioGraphMixer(double sampleRate = 48000.0, int maxVoices = 24);

    bool configureBus(int busId, int parentBus, double gainDb, double pan, bool softClip);
    bool addSend(int srcBus, int dstBus, double gainDb, bool preFader);
    bool rebuildTopology();

    void clearAccumulators() noexcept;
    void injectBus(int busId, double l, double r) noexcept;
    std::pair<double, double> processFrame() noexcept;

    int allocateVoice(std::uint32_t voiceId, int busId, int priority,
                      double rmsLevel, bool isProtectedCrafted);
    void advanceVoices(double dtSec) noexcept;
    bool releaseVoice(std::uint32_t voiceId) noexcept;
    [[nodiscard]] int activeVoiceCount() const noexcept;
    [[nodiscard]] const BusNode& bus(int busId) const noexcept;

private:
    double sampleRate_;
    int maxVoices_;
    std::array<BusNode, kMaxBuses> buses_{};
    std::vector<int> topoOrder_;
    std::array<VoiceSlot, kMaxVoices> voices_{};
};

} // namespace pra::sound::mixer
