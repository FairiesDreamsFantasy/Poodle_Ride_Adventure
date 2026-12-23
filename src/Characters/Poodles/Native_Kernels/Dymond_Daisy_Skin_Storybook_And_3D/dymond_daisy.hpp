// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstdint>

namespace pra::poodles::dymond {

enum class StorybookZone : std::uint8_t {
    WandasWarpHouse = 0,
    DecisionZone = 1,
    StorybookCourse = 2
};

struct SrgbColor {
    double r{};
    double g{};
    double b{};
};

class DymondStorybookAndSkinKernel {
public:
    static constexpr double kYellowUndertoneWeight = 0.1000;
    static constexpr double kPettingGain = 1.040;
    static constexpr double kWarmBarkHz = 590.0;
    static constexpr double kEchoPrimaryMs = 150.0;
    static constexpr double kEchoSecondaryMs = 300.0;
    static constexpr std::uint32_t kDymondId = 3u;

    explicit DymondStorybookAndSkinKernel(std::uint32_t initialPoodleId) noexcept;

    [[nodiscard]] static SrgbColor applyPeachYellowUndertone(SrgbColor peach) noexcept;
    void transitionZone(StorybookZone target) noexcept;
    void stepHeadKinetics(double phaseNorm, double riderLeanY) noexcept;

    [[nodiscard]] std::uint32_t currentPoodleId() const noexcept { return currentPoodleId_; }
    [[nodiscard]] std::uint32_t savedPriorId() const noexcept { return savedPriorId_; }
    [[nodiscard]] bool headStabilityInvariantOk(double eps = 1e-9) const noexcept;

private:
    std::uint32_t currentPoodleId_;
    std::uint32_t savedPriorId_;
    bool autoSwitched_{false};
    StorybookZone zone_{StorybookZone::WandasWarpHouse};
    double poodleY_{0.0};
    double headY_{0.0};
};

} // namespace pra::poodles::dymond
