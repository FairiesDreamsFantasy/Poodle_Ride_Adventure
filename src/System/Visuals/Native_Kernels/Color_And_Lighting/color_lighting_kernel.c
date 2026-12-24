/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Colorimetry, WCAG 2.1 & Night Mode Kernel (C11 Implementation)
 */

#include "color_lighting_kernel.h"

#include <math.h>
#include <string.h>

static double pra_cl_clamp(double v, double lo, double hi) {
    if (v < lo) { return lo; }
    if (v > hi) { return hi; }
    return v;
}

double pra_srgb_to_linear(double c) {
    double x = pra_cl_clamp(c, 0.0, 1.0);
    if (x <= 0.04045) {
        return x / 12.92;
    }
    return pow((x + 0.055) / 1.055, 2.4);
}

double pra_linear_to_srgb(double c) {
    double x = pra_cl_clamp(c, 0.0, 1.0);
    if (x <= 0.0031308) {
        return x * 12.92;
    }
    return 1.055 * pow(x, 1.0 / 2.4) - 0.055;
}

double pra_relative_luminance(pra_rgb_t srgb) {
    double rl = pra_srgb_to_linear(srgb.r);
    double gl = pra_srgb_to_linear(srgb.g);
    double bl = pra_srgb_to_linear(srgb.b);
    return 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
}

void pra_evaluate_wcag_contrast(
    pra_rgb_t foreground_srgb,
    pra_rgb_t background_srgb,
    pra_contrast_report_t *out
) {
    if (!out) {
        return;
    }
    memset(out, 0, sizeof(*out));
    double lf = pra_relative_luminance(foreground_srgb);
    double lb = pra_relative_luminance(background_srgb);
    double l1 = lf > lb ? lf : lb;
    double l2 = lf > lb ? lb : lf;
    double ratio = (l1 + 0.05) / (l2 + 0.05);

    out->lum_foreground = lf;
    out->lum_background = lb;
    out->contrast_ratio = ratio;
    out->passes_aa = (ratio >= PRA_WCAG_AA_NORMAL);
    out->passes_aaa = (ratio >= PRA_WCAG_AAA_NORMAL);
}

bool pra_is_night_mode_hour(uint8_t local_hour_24) {
    /* Wellness feature strictly active from 16:00 through 03:00 */
    uint8_t h = (uint8_t)(local_hour_24 % 24u);
    return (h >= PRA_NIGHT_MODE_START_HOUR) || (h < PRA_NIGHT_MODE_END_HOUR);
}

double pra_night_mode_strength(uint8_t local_hour_24, uint8_t local_minute) {
    uint8_t h = (uint8_t)(local_hour_24 % 24u);
    uint8_t m = local_minute < 60u ? local_minute : 59u;
    if (!pra_is_night_mode_hour(h)) {
        return 0.0;
    }
    /* Smooth 30-minute twilight ramp at 16:00..16:30, full strength until 03:00 */
    if (h == PRA_NIGHT_MODE_START_HOUR && m < 30u) {
        return 0.35 + 0.65 * ((double)m / 30.0);
    }
    return 1.0;
}

pra_rgb_t pra_apply_circadian_blue_filter(
    pra_rgb_t srgb,
    double night_strength,
    pra_storybook_theme_t theme
) {
    double s = pra_cl_clamp(night_strength, 0.0, 1.0);
    double rl = pra_srgb_to_linear(srgb.r);
    double gl = pra_srgb_to_linear(srgb.g);
    double bl = pra_srgb_to_linear(srgb.b);

    double lum_before = 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;

    double wr = 1.0 + 0.04 * s;
    double wg = 1.0 - 0.09 * s;
    double wb = 1.0 - 0.38 * s;

    rl *= wr;
    gl *= wg;
    bl *= wb;

    if (theme == PRA_THEME_CREAM) {
        gl *= 0.97;
        bl *= 0.89;
    } else if (theme == PRA_THEME_NIGHT) {
        rl *= 0.92;
        gl *= 0.86;
        bl *= 0.74;
    }

    double lum_after = 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
    if (lum_after > 1e-6) {
        double gain = pra_cl_clamp(lum_before / lum_after, 0.88, 1.12);
        double restore = 1.0 + (gain - 1.0) * (0.35 * s);
        rl *= restore;
        gl *= restore;
        bl *= restore;
    }

    pra_rgb_t out;
    out.r = pra_linear_to_srgb(rl);
    out.g = pra_linear_to_srgb(gl);
    out.b = pra_linear_to_srgb(bl);
    return out;
}

double pra_blinn_phong_nose_specular(double ndoth, bool warm_and_dry_nose) {
    double clamped = pra_cl_clamp(ndoth, 0.0, 1.0);
    if (warm_and_dry_nose) {
        /* Standardization "A": Warm and dry nose with meaningful mirror shine */
        return 0.78 * pow(clamped, 96.0);
    }
    /* Standardization "C": Cold and wet nose */
    return 0.45 * pow(clamped, 40.0);
}
