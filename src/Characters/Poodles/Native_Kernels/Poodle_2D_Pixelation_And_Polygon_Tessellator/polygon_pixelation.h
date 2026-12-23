/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_POLYGON_PIXELATION_H
#define PRA_PDL_POLYGON_PIXELATION_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef struct PraPdl2dPoint {
    double x;
    double y;
} PraPdl2dPoint;

typedef struct PraPdl2dTriangle {
    uint32_t i0;
    uint32_t i1;
    uint32_t i2;
} PraPdl2dTriangle;

PraPdl2dPoint pra_pdl_poly_cubic_bezier(
    PraPdl2dPoint p0,
    PraPdl2dPoint p1,
    PraPdl2dPoint p2,
    PraPdl2dPoint p3,
    double t
);
double pra_pdl_poly_bezier_arc_length(
    PraPdl2dPoint p0,
    PraPdl2dPoint p1,
    PraPdl2dPoint p2,
    PraPdl2dPoint p3,
    size_t subdivisions
);
double pra_pdl_poly_signed_area(const PraPdl2dPoint *verts, size_t count);
bool pra_pdl_poly_point_in_triangle(
    PraPdl2dPoint p,
    PraPdl2dPoint a,
    PraPdl2dPoint b,
    PraPdl2dPoint c
);
size_t pra_pdl_poly_triangulate_ear_clip(
    const PraPdl2dPoint *verts,
    size_t vert_count,
    PraPdl2dTriangle *out_tris,
    size_t max_tris
);
double pra_pdl_poly_sdf_rounded_box(
    double px,
    double py,
    double half_w,
    double half_h,
    double radius
);
double pra_pdl_poly_bayer4x4_threshold(uint32_t x_px, uint32_t y_px);
bool pra_pdl_poly_pixelate_sample(
    double world_x,
    double world_y,
    double pixel_size,
    double half_w,
    double half_h,
    double corner_radius,
    PraPdl2dPoint *out_snapped_center
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_POLYGON_PIXELATION_H */
