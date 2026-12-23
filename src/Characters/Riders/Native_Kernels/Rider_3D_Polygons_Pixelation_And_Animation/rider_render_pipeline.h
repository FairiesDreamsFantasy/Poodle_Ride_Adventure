/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_RDR_RENDER_PIPELINE_H
#define PRA_RDR_RENDER_PIPELINE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef enum PraRdrCategory {
    PRA_RDR_CAT_PRIMARY_BABYLON_FREE = 0,
    PRA_RDR_CAT_UNCATEGORIZED_PRESERVED = 1,
    PRA_RDR_CAT_BABYLONIAN_QUARANTINED = 2
} PraRdrCategory;

typedef struct PraRdrVec3 {
    double x;
    double y;
    double z;
} PraRdrVec3;

typedef struct PraRdrVec2 {
    double x;
    double y;
} PraRdrVec2;

typedef struct PraRdrRenderProjectionInput {
    PraRdrVec3 world_point;
    PraRdrVec3 camera_origin;
    double yaw_rad;
    double pitch_rad;
    double focal_length_px;
    double viewport_center_x;
    double viewport_center_y;
    double pixel_grid_size;
} PraRdrRenderProjectionInput;

typedef struct PraRdrProjectedPixelPoint {
    double screen_x;
    double screen_y;
    double quantized_x;
    double quantized_y;
    double camera_depth;
    bool in_front_of_camera;
} PraRdrProjectedPixelPoint;

typedef struct PraRdrPhilipGeometrySpec {
    const char *canonical_id;
    PraRdrCategory preserved_category;
    bool is_babylon_free;
    double camera_height_offset;
    double eye_level_offset;
    double field_of_view_deg;
} PraRdrPhilipGeometrySpec;

PraRdrProjectedPixelPoint pra_rdr_render_project_and_pixelate(
    const PraRdrRenderProjectionInput *input
);

double pra_rdr_render_polygon_signed_area(const PraRdrVec2 *vertices, int32_t count);

bool pra_rdr_render_is_ccw_winding(const PraRdrVec2 *vertices, int32_t count);

double pra_rdr_render_blend_limb_angle_deg(
    double base_deg,
    double stride_amp_deg,
    double phase_rad,
    double lean_01
);

PraRdrPhilipGeometrySpec pra_rdr_render_get_philip_preserved_spec(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_RDR_RENDER_PIPELINE_H */
