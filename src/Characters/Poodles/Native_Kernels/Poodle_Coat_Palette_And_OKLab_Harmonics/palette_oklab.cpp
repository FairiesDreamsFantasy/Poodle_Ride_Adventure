// SPDX-License-Identifier: GPL-3.0-or-later
#include "palette_oklab.hpp"

#include <algorithm>
#include <cmath>

namespace pra::poodles::palette {

double PoodlePaletteColorimetry::srgbToLinear(double c) noexcept {
    const double x = std::clamp(c, 0.0, 1.0);
    return x <= 0.04045 ? x / 12.92 : std::pow((x + 0.055) / 1.055, 2.4);
}

double PoodlePaletteColorimetry::linearToSrgb(double l) noexcept {
    const double x = std::clamp(l, 0.0, 1.0);
    return x <= 0.0031308 ? 12.92 * x : 1.055 * std::pow(x, 1.0 / 2.4) - 0.055;
}

Oklab PoodlePaletteColorimetry::toOklab(Rgb srgb) noexcept {
    const double r = srgbToLinear(srgb.r);
    const double g = srgbToLinear(srgb.g);
    const double b = srgbToLinear(srgb.b);
    const double l = std::cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const double m = std::cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const double s = std::cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return Oklab{
        0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
        1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    };
}

Rgb PoodlePaletteColorimetry::toSrgb(Oklab lab) noexcept {
    const double l_ = lab.L + 0.3963377774 * lab.a + 0.2158037573 * lab.b;
    const double m_ = lab.L - 0.1055613458 * lab.a - 0.0638541728 * lab.b;
    const double s_ = lab.L - 0.0894841775 * lab.a - 1.2914855480 * lab.b;
    const double l = l_ * l_ * l_;
    const double m = m_ * m_ * m_;
    const double s = s_ * s_ * s_;
    return Rgb{
        linearToSrgb(+4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
        linearToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
        linearToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)
    };
}

Rgb PoodlePaletteColorimetry::lerpOklab(Rgb a, Rgb b, double t) noexcept {
    const double u = std::clamp(t, 0.0, 1.0);
    const auto la = toOklab(a);
    const auto lb = toOklab(b);
    return toSrgb(Oklab{la.L + (lb.L - la.L) * u, la.a + (lb.a - la.a) * u, la.b + (lb.b - la.b) * u});
}

double PoodlePaletteColorimetry::wcagContrast(Rgb fg, Rgb bg) noexcept {
    auto lum = [](Rgb c) noexcept {
        return 0.2126 * srgbToLinear(c.r) + 0.7152 * srgbToLinear(c.g) + 0.0722 * srgbToLinear(c.b);
    };
    const double l1 = lum(fg), l2 = lum(bg);
    return (std::max(l1, l2) + 0.05) / (std::min(l1, l2) + 0.05);
}

bool PoodlePaletteColorimetry::isNightWellnessHour(std::uint32_t hour24) noexcept {
    const auto h = hour24 % 24u;
    return h >= 16u || h < 3u;
}

Rgb PoodlePaletteColorimetry::applyNightFilter(Rgb srgb, std::uint32_t hour24) noexcept {
    if (!isNightWellnessHour(hour24)) return srgb;
    return Rgb{
        linearToSrgb(srgbToLinear(srgb.r) * 1.02),
        linearToSrgb(srgbToLinear(srgb.g) * 0.92),
        linearToSrgb(srgbToLinear(srgb.b) * 0.68)
    };
}

} // namespace pra::poodles::palette
