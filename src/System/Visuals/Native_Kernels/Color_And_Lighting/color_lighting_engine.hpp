/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Colorimetry & Circadian Lighting Engine (C++20 Header)
 */

#ifndef PRA_COLOR_LIGHTING_ENGINE_HPP
#define PRA_COLOR_LIGHTING_ENGINE_HPP

#include <cstdint>

namespace pra::visuals::color {

constexpr std::uint8_t kNightStartHour = 16u;
constexpr std::uint8_t kNightEndHour = 3u;

enum class StorybookTheme : std::uint8_t {
    White = 0,
    Cream = 1,
    Night = 2
};

struct Rgb {
    double r{0.0};
    double g{0.0};
    double b{0.0};
};

struct WcagContrastReport {
    double lumFg{0.0};
    double lumBg{0.0};
    double ratio{1.0};
    bool passAa{false};
    bool passAaa{false};
};

class ColorLightingEngine {
public:
    static double srgbToLinear(double c) noexcept;
    static double linearToSrgb(double c) noexcept;
    static double relativeLuminance(const Rgb& srgb) noexcept;
    static WcagContrastReport contrastReport(const Rgb& fg, const Rgb& bg) noexcept;

    static bool isNightModeHour(std::uint8_t localHour24) noexcept;
    static double nightModeStrength(std::uint8_t localHour24, std::uint8_t localMinute) noexcept;
    static Rgb applyCircadianBlueFilter(
        const Rgb& srgb,
        double nightStrength,
        StorybookTheme theme
    ) noexcept;
    static double noseSpecular(double ndoth, bool warmAndDry) noexcept;
};

} // namespace pra::visuals::color

#endif // PRA_COLOR_LIGHTING_ENGINE_HPP
