// SPDX-License-Identifier: GPL-3.0-or-later
package com.fairiesdreams.pra.poodles.palette;

public final class PoodlePaletteOklab {
    public record Rgb(double r, double g, double b) {}
    public record Oklab(double l, double a, double b) {}

    public static double srgbToLinear(double c) {
        double x = Math.max(0.0, Math.min(1.0, c));
        return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    }

    public static double linearToSrgb(double l) {
        double x = Math.max(0.0, Math.min(1.0, l));
        return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1.0 / 2.4) - 0.055;
    }

    public static Oklab toOklab(Rgb srgb) {
        double r = srgbToLinear(srgb.r), g = srgbToLinear(srgb.g), b = srgbToLinear(srgb.b);
        double l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
        double m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
        double s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
        return new Oklab(
            0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
            1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
        );
    }

    public static boolean isNightWellnessHour(int hour24) {
        int h = ((hour24 % 24) + 24) % 24;
        return h >= 16 || h < 3;
    }
}
