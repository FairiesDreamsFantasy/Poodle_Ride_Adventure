/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file acoustic_raycasting_occlusion.h
 * @brief Acoustic ray-segment intersection, cumulative wall transmission loss
 *        (STC dB), 1st-order image-source early reflections, and dynamic area
 *        echo scaling preserving 120/250ms & 150/300ms crafted delay timings.
 */

#ifndef PRA_ENGINE_ACOUSTIC_RAYCASTING_OCCLUSION_H
#define PRA_ENGINE_ACOUSTIC_RAYCASTING_OCCLUSION_H

#include <stdint.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_ACRAY_MAX_WALLS          64
#define PRA_ACRAY_SPEED_OF_SOUND_FPS 1125.328084 /* 343.0 m/s in ft/s */

#define PRA_WALL_MAT_OPEN_DOOR       0u
#define PRA_WALL_MAT_WOOD_PANEL      1u
#define PRA_WALL_MAT_GLASS_PANE      2u
#define PRA_WALL_MAT_PLASTER_STUD    3u
#define PRA_WALL_MAT_STONE_MASONRY   4u
#define PRA_WALL_MAT_STEEL_ELEVATOR  5u

#define PRA_AREA_ACOUSTIC_FOYER      0u
#define PRA_AREA_ACOUSTIC_TEA_ROOM   1u
#define PRA_AREA_ACOUSTIC_GARDEN     2u
#define PRA_AREA_ACOUSTIC_PORCH      3u
#define PRA_AREA_ACOUSTIC_CELLAR     4u
#define PRA_AREA_ACOUSTIC_STORYBOOK  5u

#define PRA_ACRAY_ERR_OK             0
#define PRA_ACRAY_ERR_INVALID_ARG    (-1)

typedef struct PraAcousticWall {
    double  x0_ft;
    double  y0_ft;
    double  x1_ft;
    double  y1_ft;
    uint8_t material;
    double  absorption_coeff; /* [0.02, 0.99] */
} PraAcousticWall;

typedef struct PraOcclusionResult {
    int32_t walls_crossed;
    double  direct_distance_ft;
    double  direct_delay_ms;
    double  transmission_loss_db;
    double  linear_gain;
    double  lowpass_cutoff_hz;
} PraOcclusionResult;

typedef struct PraEarlyReflection {
    int32_t valid;
    double  bounce_x_ft;
    double  bounce_y_ft;
    double  path_length_ft;
    double  delay_ms;
    double  linear_gain;
} PraEarlyReflection;

typedef struct PraDynamicEchoProfile {
    int32_t enabled;
    double  tap1_delay_ms;
    double  tap2_delay_ms;
    double  tap1_gain;
    double  tap2_gain;
    double  feedback_damping;
} PraDynamicEchoProfile;

double  pra_acray_wall_stc_db(uint8_t material);

int32_t pra_acray_segment_intersect(double ax, double ay, double bx, double by,
                                    double cx, double cy, double dx, double dy,
                                    double *out_t, double *out_ix, double *out_iy);

int32_t pra_acray_evaluate_occlusion(const PraAcousticWall *walls,
                                     size_t wall_count,
                                     double src_x, double src_y,
                                     double lst_x, double lst_y,
                                     PraOcclusionResult *out_res);

int32_t pra_acray_image_source_reflection(const PraAcousticWall *wall,
                                          double src_x, double src_y,
                                          double lst_x, double lst_y,
                                          PraEarlyReflection *out_ref);

int32_t pra_acray_resolve_poodle_echo(uint32_t poodle_id,
                                      uint32_t area_acoustic_kind,
                                      PraDynamicEchoProfile *out_profile);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_ACOUSTIC_RAYCASTING_OCCLUSION_H */
