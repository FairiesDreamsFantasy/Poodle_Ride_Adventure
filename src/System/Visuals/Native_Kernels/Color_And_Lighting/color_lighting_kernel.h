/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Colorimetry, WCAG 2.1 & Night Mode Kernel (C11 Header)
 * IEC 61966-2-1 sRGB/Linear conversions, WCAG 2.1 contrast ratio,
 * 16:00-03:00 circadian Night Mode wellness window, and Storybook theme profiles.
 */

#ifndef PRA_COLOR_LIGHTING_KERNEL_H
#define PRA_COLOR_LIGHTING_KERNEL_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_NIGHT_MODE_START_HOUR 16u
#define PRA_NIGHT_MODE_END_HOUR 3u
#define PRA_WCAG_AA_NORMAL 4.5
#define PRA_WCAG_AAA_NORMAL 7.0

typedef enum pra_storybook_theme {
    PRA_THEME_WHITE = 0,
    PRA_THEME_CREAM = 1,
    PRA_THEME_NIGHT = 2
} pra_storybook_theme_t;

typedef struct pra_rgb {
    double r;
    double g;
    double b;
} pra_rgb_t;

typedef struct pra_contrast_report {
    double lum_foreground;
    double lum_background;
    double contrast_ratio;
    bool passes_aa;
    bool passes_aaa;
} pra_contrast_report_t;

double pra_srgb_to_linear(double c);
double pra_linear_to_srgb(double c);
double pra_relative_luminance(pra_rgb_t srgb);
void pra_evaluate_wcag_contrast(
    pra_rgb_t foreground_srgb,
    pra_rgb_t background_srgb,
    pra_contrast_report_t *out
);

bool pra_is_night_mode_hour(uint8_t local_hour_24);
double pra_night_mode_strength(uint8_t local_hour_24, uint8_t local_minute);
pra_rgb_t pra_apply_circadian_blue_filter(
    pra_rgb_t srgb,
    double night_strength,
    pra_storybook_theme_t theme
);
double pra_blinn_phong_nose_specular(
    double ndoth,
    bool warm_and_dry_nose
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_COLOR_LIGHTING_KERNEL_H */
