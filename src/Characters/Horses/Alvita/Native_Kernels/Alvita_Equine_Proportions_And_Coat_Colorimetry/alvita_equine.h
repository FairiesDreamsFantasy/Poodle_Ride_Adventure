/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_ALV_EQUINE_PROPORTIONS_H
#define PRA_ALV_EQUINE_PROPORTIONS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_ALV_SHOULDER_HEIGHT_FT 5.25
#define PRA_ALV_HEAD_HEIGHT_FT 7.0
#define PRA_ALV_PONY_COLOR_RGB 0xF48FB1U
#define PRA_ALV_MANE_COLOR_RGB 0xFFFFFFU
#define PRA_ALV_EYE_COLOR_RGB 0x03A9F4U

typedef struct PraAlvEquinePose {
    double shoulder_y_ft;
    double head_y_ft;
    double neck_lift_ft;
    double stride_phase_rad;
    double coat_mane_contrast_ratio;
    double eye_coat_delta_luma;
    bool doorway_clearance_ok;
} PraAlvEquinePose;

double pra_alv_equine_relative_luminance(uint32_t hex_rgb);

PraAlvEquinePose pra_alv_equine_eval_pose(
    double gait_phase_rad,
    double speed_fps,
    double overhead_clearance_ft
);

bool pra_alv_equine_verify_constants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ALV_EQUINE_PROPORTIONS_H */
