/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "alvita_equine.h"

#include <math.h>

static double srgb_channel_to_linear(uint8_t ch) {
    double c = (double)ch / 255.0;
    if (c <= 0.04045) return c / 12.92;
    return pow((c + 0.055) / 1.055, 2.4);
}

double pra_alv_equine_relative_luminance(uint32_t hex_rgb) {
    double r = srgb_channel_to_linear((uint8_t)((hex_rgb >> 16) & 0xFFU));
    double g = srgb_channel_to_linear((uint8_t)((hex_rgb >> 8) & 0xFFU));
    double b = srgb_channel_to_linear((uint8_t)(hex_rgb & 0xFFU));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

PraAlvEquinePose pra_alv_equine_eval_pose(
    double gait_phase_rad,
    double speed_fps,
    double overhead_clearance_ft
) {
    PraAlvEquinePose out = {
        PRA_ALV_SHOULDER_HEIGHT_FT,
        PRA_ALV_HEAD_HEIGHT_FT,
        PRA_ALV_HEAD_HEIGHT_FT - PRA_ALV_SHOULDER_HEIGHT_FT,
        gait_phase_rad,
        1.0,
        0.0,
        false
    };

    double amp = fmin(0.22, fmax(0.0, speed_fps) * 0.012);
    double bob = sin(gait_phase_rad) * amp;
    out.shoulder_y_ft = PRA_ALV_SHOULDER_HEIGHT_FT + bob;
    out.head_y_ft = PRA_ALV_HEAD_HEIGHT_FT + bob * 0.85;
    out.neck_lift_ft = out.head_y_ft - out.shoulder_y_ft;

    double l_pony = pra_alv_equine_relative_luminance(PRA_ALV_PONY_COLOR_RGB);
    double l_mane = pra_alv_equine_relative_luminance(PRA_ALV_MANE_COLOR_RGB);
    double l_eye = pra_alv_equine_relative_luminance(PRA_ALV_EYE_COLOR_RGB);
    double hi = fmax(l_pony, l_mane);
    double lo = fmin(l_pony, l_mane);

    out.coat_mane_contrast_ratio = (hi + 0.05) / (lo + 0.05);
    out.eye_coat_delta_luma = fabs(l_pony - l_eye);
    out.doorway_clearance_ok = (out.head_y_ft <= overhead_clearance_ft);
    return out;
}

bool pra_alv_equine_verify_constants(void) {
    return fabs(PRA_ALV_SHOULDER_HEIGHT_FT - 5.25) <= 1e-9
        && fabs(PRA_ALV_HEAD_HEIGHT_FT - 7.0) <= 1e-9
        && (PRA_ALV_PONY_COLOR_RGB == 0xF48FB1U)
        && (PRA_ALV_MANE_COLOR_RGB == 0xFFFFFFU)
        && (PRA_ALV_EYE_COLOR_RGB == 0x03A9F4U);
}
