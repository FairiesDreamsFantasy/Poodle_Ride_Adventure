/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Colorimetry & Circadian Lighting Engine (C++20 Implementation)
 */

#include "color_lighting_engine.hpp"

#include <algorithm>
#include <cmath>

namespace pra::visuals::color {

double ColorLightingEngine::srgbToLinear(double c) noexcept {
    const double x = std::clamp(c, 0.0, 1.0);
    return (x <= 0.04045) ? (x / 12.92) : std::pow((x + 0.055) / 1.055, 2.4);
}

double ColorLightingEngine::linearToSrgb(double c) noexcept {
    const double x = std::clamp(c, 0.0, 1.0);
    return (x <= 0.0031308) ? (x * 12.92) : (1.055 * std::pow(x, 1.0 / 2.4) - 0.055);
}

double ColorLightingEngine::relativeLuminance(const Rgb& srgb) noexcept {
    return 0.2126 * srgbToLinear(srgb.r) +
           0.7152 * srgbToLinear(srgb.g) +
           0.0722 * srgbToLinear(srgb.b);
}

WcagContrastReport ColorLightingEngine::contrastReport(const Rgb& fg, const Rgb& bg) noexcept {
    const double lf = relativeLuminance(fg);
    const double lb = relativeLuminance(bg);
    const double hi = std::max(lf, lb);
    const double lo = std::min(lf, lb);
    const double ratio = (hi + 0.05) / (lo + 0.05);
    return WcagContrastReport{lf, lb, ratio, ratio >= 4.5, ratio >= 7.0};
}

bool ColorLightingEngine::isNightModeHour(std::uint8_t localHour24) noexcept {
    const std::uint8_t h = static_cast<std::uint8_t>(localHour24 % 24u);
    return (h >= kNightStartHour) || (h < kNightEndHour);
}

double ColorLightingEngine::nightModeStrength(
    std::uint8_t localHour24,
    std::uint8_t localMinute
) noexcept {
    const std::uint8_t h = static_cast<std::uint8_t>(localHour24 % 24u);
    const std::uint8_t m = std::min<std::uint8_t>(localMinute, 59u);
    if (!isNightModeHour(h)) {
        return 0.0;
    }
    if (h == kNightStartHour && m < 30u) {
        return 0.35 + 0.65 * (static_cast<double>(m) / 30.0);
    }
    return 1.0;
}

Rgb ColorLightingEngine::applyCircadianBlueFilter(
    const Rgb& srgb,
    double nightStrength,
    StorybookTheme theme
) noexcept {
    const double s = std::clamp(nightStrength, 0.0, 1.0);
    double rl = srgbToLinear(srgb.r);
    double gl = srgbToLinear(srgb.g);
    double bl = srgbToLinear(srgb.b);
    const double lumBefore = 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;

    rl *= (1.0 + 0.04 * s);
    gl *= (1.0 - 0.09 * s);
    bl *= (1.0 - 0.38 * s);

    if (theme == StorybookTheme::Cream) {
        gl *= 0.97;
        bl *= 0.89;
    } else if (theme == StorybookTheme::Night) {
        rl *= 0.92;
        gl *= 0.86;
        bl *= 0.74;
    }

    const double lumAfter = 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
    if (lumAfter > 1e-6) {
        const double gain = std::clamp(lumBefore / lumAfter, 0.88, 1.12);
        const double restore = 1.0 + (gain - 1.0) * (0.35 * s);
        rl *= restore;
        gl *= restore;
        bl *= restore;
    }

    return Rgb{linearToSrgb(rl), linearToSrgb(gl), linearToSrgb(bl)};
}

double ColorLightingEngine::noseSpecular(double ndoth, bool warmAndDry) noexcept {
    const double c = std::clamp(ndoth, 0.0, 1.0);
    return warmAndDry ? (0.78 * std::pow(c, 96.0)) : (0.45 * std::pow(c, 40.0));
}

} // namespace pra::visuals::color
