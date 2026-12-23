/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "polygon_pixelation.h"

#include <math.h>

static double cross2(PraPdl2dPoint a, PraPdl2dPoint b, PraPdl2dPoint c) {
    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

PraPdl2dPoint pra_pdl_poly_cubic_bezier(
    PraPdl2dPoint p0,
    PraPdl2dPoint p1,
    PraPdl2dPoint p2,
    PraPdl2dPoint p3,
    double t
) {
    double u = (t < 0.0) ? 0.0 : (t > 1.0 ? 1.0 : t);
    double om = 1.0 - u;
    double om2 = om * om;
    double u2 = u * u;
    double w0 = om2 * om;
    double w1 = 3.0 * om2 * u;
    double w2 = 3.0 * om * u2;
    double w3 = u2 * u;

    PraPdl2dPoint out;
    out.x = w0 * p0.x + w1 * p1.x + w2 * p2.x + w3 * p3.x;
    out.y = w0 * p0.y + w1 * p1.y + w2 * p2.y + w3 * p3.y;
    return out;
}

double pra_pdl_poly_bezier_arc_length(
    PraPdl2dPoint p0,
    PraPdl2dPoint p1,
    PraPdl2dPoint p2,
    PraPdl2dPoint p3,
    size_t subdivisions
) {
    size_t n = (subdivisions > 0u) ? subdivisions : 16u;
    PraPdl2dPoint prev = p0;
    double total = 0.0;
    for (size_t i = 1u; i <= n; ++i) {
        double t = (double)i / (double)n;
        PraPdl2dPoint cur = pra_pdl_poly_cubic_bezier(p0, p1, p2, p3, t);
        double dx = cur.x - prev.x;
        double dy = cur.y - prev.y;
        total += sqrt(dx * dx + dy * dy);
        prev = cur;
    }
    return total;
}

double pra_pdl_poly_signed_area(const PraPdl2dPoint *verts, size_t count) {
    if (!verts || count < 3u) return 0.0;
    double sum = 0.0;
    for (size_t i = 0u; i < count; ++i) {
        size_t j = (i + 1u) % count;
        sum += verts[i].x * verts[j].y - verts[j].x * verts[i].y;
    }
    return 0.5 * sum;
}

bool pra_pdl_poly_point_in_triangle(
    PraPdl2dPoint p,
    PraPdl2dPoint a,
    PraPdl2dPoint b,
    PraPdl2dPoint c
) {
    double c1 = cross2(a, b, p);
    double c2 = cross2(b, c, p);
    double c3 = cross2(c, a, p);
    bool has_neg = (c1 < -1e-12) || (c2 < -1e-12) || (c3 < -1e-12);
    bool has_pos = (c1 > 1e-12) || (c2 > 1e-12) || (c3 > 1e-12);
    return !(has_neg && has_pos);
}

size_t pra_pdl_poly_triangulate_ear_clip(
    const PraPdl2dPoint *verts,
    size_t vert_count,
    PraPdl2dTriangle *out_tris,
    size_t max_tris
) {
    if (!verts || !out_tris || vert_count < 3u || vert_count > 128u || max_tris == 0u) return 0u;
    uint32_t indices[128];
    double ccw_sign = (pra_pdl_poly_signed_area(verts, vert_count) >= 0.0) ? 1.0 : -1.0;
    for (size_t i = 0u; i < vert_count; ++i) {
        indices[i] = (uint32_t)i;
    }

    size_t remaining = vert_count;
    size_t tri_count = 0u;
    size_t guard = 0u;

    while (remaining > 3u && tri_count < max_tris && guard < vert_count * vert_count) {
        ++guard;
        bool clipped = false;
        for (size_t k = 0u; k < remaining; ++k) {
            size_t prev_k = (k == 0u) ? (remaining - 1u) : (k - 1u);
            size_t next_k = (k + 1u) % remaining;
            uint32_t ia = indices[prev_k];
            uint32_t ib = indices[k];
            uint32_t ic = indices[next_k];

            double c = cross2(verts[ia], verts[ib], verts[ic]) * ccw_sign;
            if (c <= 1e-10) continue;

            bool contains_other = false;
            for (size_t m = 0u; m < remaining; ++m) {
                if (m == prev_k || m == k || m == next_k) continue;
                if (pra_pdl_poly_point_in_triangle(verts[indices[m]], verts[ia], verts[ib], verts[ic])) {
                    contains_other = true;
                    break;
                }
            }
            if (contains_other) continue;

            out_tris[tri_count].i0 = ia;
            out_tris[tri_count].i1 = ib;
            out_tris[tri_count].i2 = ic;
            ++tri_count;

            for (size_t shift = k; shift + 1u < remaining; ++shift) {
                indices[shift] = indices[shift + 1u];
            }
            --remaining;
            clipped = true;
            break;
        }
        if (!clipped) break;
    }

    if (remaining == 3u && tri_count < max_tris) {
        out_tris[tri_count].i0 = indices[0];
        out_tris[tri_count].i1 = indices[1];
        out_tris[tri_count].i2 = indices[2];
        ++tri_count;
    }
    return tri_count;
}

double pra_pdl_poly_sdf_rounded_box(
    double px,
    double py,
    double half_w,
    double half_h,
    double radius
) {
    double qx = fabs(px) - (half_w - radius);
    double qy = fabs(py) - (half_h - radius);
    double ox = (qx > 0.0) ? qx : 0.0;
    double oy = (qy > 0.0) ? qy : 0.0;
    double inside = (qx > qy) ? qx : qy;
    return sqrt(ox * ox + oy * oy) + ((inside < 0.0) ? inside : 0.0) - radius;
}

double pra_pdl_poly_bayer4x4_threshold(uint32_t x_px, uint32_t y_px) {
    static const uint8_t bayer[4][4] = {
        { 0u,  8u,  2u, 10u},
        {12u,  4u, 14u,  6u},
        { 3u, 11u,  1u,  9u},
        {15u,  7u, 13u,  5u}
    };
    return ((double)bayer[y_px & 3u][x_px & 3u] + 0.5) / 16.0;
}

bool pra_pdl_poly_pixelate_sample(
    double world_x,
    double world_y,
    double pixel_size,
    double half_w,
    double half_h,
    double corner_radius,
    PraPdl2dPoint *out_snapped_center
) {
    double ps = (pixel_size > 1e-3) ? pixel_size : 1.0;
    double gx = floor(world_x / ps);
    double gy = floor(world_y / ps);
    double cx = (gx + 0.5) * ps;
    double cy = (gy + 0.5) * ps;
    if (out_snapped_center) {
        out_snapped_center->x = cx;
        out_snapped_center->y = cy;
    }
    return pra_pdl_poly_sdf_rounded_box(cx, cy, half_w, half_h, corner_radius) <= 0.0;
}
