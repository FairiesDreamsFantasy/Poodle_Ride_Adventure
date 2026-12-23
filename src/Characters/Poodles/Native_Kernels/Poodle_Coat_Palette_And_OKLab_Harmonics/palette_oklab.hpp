// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstdint>

namespace pra::poodles::palette {

struct Rgb {
    double r{}, g{}, b{};
};

struct Oklab {
    double L{}, a{}, b{};
};

class PoodlePaletteColorimetry {
public:
    [[nodiscard]] static double srgbToLinear(double c) noexcept;
    [[nodiscard]] static double linearToSrgb(double l) noexcept;
    [[nodiscard]] static Oklab toOklab(Rgb srgb) noexcept;
    [[nodiscard]] static Rgb toSrgb(Oklab lab) noexcept;
    [[nodiscard]] static Rgb lerpOklab(Rgb a, Rgb b, double t) noexcept;
    [[nodiscard]] static double wcagContrast(Rgb fg, Rgb bg) noexcept;
    [[nodiscard]] static bool isNightWellnessHour(std::uint32_t hour24) noexcept;
    [[nodiscard]] static Rgb applyNightFilter(Rgb srgb, std::uint32_t hour24) noexcept;
};

} // namespace pra::poodles::palette
