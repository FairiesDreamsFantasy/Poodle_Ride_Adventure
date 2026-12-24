/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "rider_render_pipeline.h"

#include <math.h>

static double quantize_to_pixel_grid(double v, double grid) {
    double g = fmax(1.0, grid);
    return floor(v / g + 0.5) * g;
}

PraRdrProjectedPixelPoint pra_rdr_render_project_and_pixelate(
    const PraRdrRenderProjectionInput *input
) {
    PraRdrProjectedPixelPoint out = {0.0, 0.0, 0.0, 0.0, 0.0, false};
    if (!input) return out;

    double dx = input->world_point.x - input->camera_origin.x;
    double dy = input->world_point.y - input->camera_origin.y;
    double dz = input->world_point.z - input->camera_origin.z;

    double cos_y = cos(input->yaw_rad);
    double sin_y = sin(input->yaw_rad);
    double cos_p = cos(input->pitch_rad);
    double sin_p = sin(input->pitch_rad);

    double vx = dx * cos_y - dz * sin_y;
    double vz_yaw = dx * sin_y + dz * cos_y;
    double vy = dy * cos_p - vz_yaw * sin_p;
    double vz = dy * sin_p + vz_yaw * cos_p;

    out.camera_depth = vz;
    if (vz <= 0.1) {
        out.in_front_of_camera = false;
        return out;
    }

    double f = fmax(50.0, input->focal_length_px);
    double sx = input->viewport_center_x + (vx / vz) * f;
    double sy = input->viewport_center_y - (vy / vz) * f;

    out.screen_x = sx;
    out.screen_y = sy;
    out.quantized_x = quantize_to_pixel_grid(sx, input->pixel_grid_size);
    out.quantized_y = quantize_to_pixel_grid(sy, input->pixel_grid_size);
    out.in_front_of_camera = true;
    return out;
}

double pra_rdr_render_polygon_signed_area(const PraRdrVec2 *vertices, int32_t count) {
    if (!vertices || count < 3) return 0.0;
    double twice_area = 0.0;
    for (int32_t i = 0; i < count; ++i) {
        int32_t j = (i + 1) % count;
        twice_area += (vertices[i].x * vertices[j].y) - (vertices[j].x * vertices[i].y);
    }
    return 0.5 * twice_area;
}

bool pra_rdr_render_is_ccw_winding(const PraRdrVec2 *vertices, int32_t count) {
    return pra_rdr_render_polygon_signed_area(vertices, count) > 1e-9;
}

double pra_rdr_render_blend_limb_angle_deg(
    double base_deg,
    double stride_amp_deg,
    double phase_rad,
    double lean_01
) {
    double l = lean_01 < 0.0 ? 0.0 : (lean_01 > 1.0 ? 1.0 : lean_01);
    return base_deg + stride_amp_deg * sin(phase_rad) + l * 14.0;
}

PraRdrPhilipGeometrySpec pra_rdr_render_get_philip_preserved_spec(void) {
    PraRdrPhilipGeometrySpec spec = {
        "philip",
        PRA_RDR_CAT_UNCATEGORIZED_PRESERVED,
        false,
        66.0,
        3.5,
        95.0
    };
    return spec;
}
