/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "spherical_3d.h"

#include <math.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static double clamp01(double v) {
    if (v < 0.0) return 0.0;
    if (v > 1.0) return 1.0;
    return v;
}

PraPdl3dVec3 pra_pdl_3d_rotate_yaw_pitch(PraPdl3dVec3 v, double yaw_rad, double pitch_rad) {
    double cy = cos(yaw_rad);
    double sy = sin(yaw_rad);
    double cp = cos(pitch_rad);
    double sp = sin(pitch_rad);

    double x1 = v.x * cy + v.z * sy;
    double z1 = -v.x * sy + v.z * cy;
    double y2 = v.y * cp - z1 * sp;
    double z2 = v.y * sp + z1 * cp;

    PraPdl3dVec3 out;
    out.x = x1;
    out.y = y2;
    out.z = z2;
    return out;
}

PraPdl3dVec3 pra_pdl_3d_vec_normalize(PraPdl3dVec3 v) {
    double len2 = v.x * v.x + v.y * v.y + v.z * v.z;
    if (len2 <= 1e-18) {
        PraPdl3dVec3 fallback = {0.0, 1.0, 0.0};
        return fallback;
    }
    double inv = 1.0 / sqrt(len2);
    PraPdl3dVec3 out = {v.x * inv, v.y * inv, v.z * inv};
    return out;
}

double pra_pdl_3d_vec_dot(PraPdl3dVec3 a, PraPdl3dVec3 b) {
    return a.x * b.x + a.y * b.y + a.z * b.z;
}

double pra_pdl_3d_ggx_ndf(double ndh, double roughness) {
    double n = clamp01(ndh);
    double r = (roughness > 0.04) ? roughness : 0.04;
    double a = r * r;
    double a2 = a * a;
    double d = (n * n) * (a2 - 1.0) + 1.0;
    return a2 / (M_PI * d * d + 1e-12);
}

double pra_pdl_3d_fresnel_schlick(double cos_theta, double f0) {
    double ct = clamp01(cos_theta);
    double f = clamp01(f0);
    return f + (1.0 - f) * pow(1.0 - ct, 5.0);
}

double pra_pdl_3d_subsurface_coat_wrap(double ndl, double wrap_factor, double scatter_strength) {
    double w = clamp01(wrap_factor);
    double wrap = clamp01((ndl + w) / (1.0 + w));
    double scatter = clamp01(scatter_strength) * pow(1.0 - clamp01(fabs(ndl)), 2.2);
    return clamp01(wrap + 0.35 * scatter);
}

bool pra_pdl_3d_ray_ellipsoid_t(
    PraPdl3dVec3 ray_origin,
    PraPdl3dVec3 ray_dir,
    PraPdl3dVec3 center,
    PraPdl3dVec3 radii,
    double *out_t_near
) {
    if (radii.x <= 1e-9 || radii.y <= 1e-9 || radii.z <= 1e-9) return false;
    PraPdl3dVec3 oc = {
        (ray_origin.x - center.x) / radii.x,
        (ray_origin.y - center.y) / radii.y,
        (ray_origin.z - center.z) / radii.z
    };
    PraPdl3dVec3 d = {
        ray_dir.x / radii.x,
        ray_dir.y / radii.y,
        ray_dir.z / radii.z
    };
    double a = pra_pdl_3d_vec_dot(d, d);
    double b = 2.0 * pra_pdl_3d_vec_dot(oc, d);
    double c = pra_pdl_3d_vec_dot(oc, oc) - 1.0;
    double disc = b * b - 4.0 * a * c;
    if (disc < 0.0 || a <= 1e-18) return false;
    double root = sqrt(disc);
    double t0 = (-b - root) / (2.0 * a);
    double t1 = (-b + root) / (2.0 * a);
    double t = (t0 >= 0.0) ? t0 : t1;
    if (t < 0.0) return false;
    if (out_t_near) *out_t_near = t;
    return true;
}

PraPdl3dProjectedPrimitive pra_pdl_3d_project_and_shade(
    const PraPdl3dSphereNode *node,
    const PraPdl3dCamera *cam,
    PraPdl3dVec3 world_origin,
    double poodle_y_offset,
    double rider_lean_y_offset,
    PraPdl3dVec3 sun_dir_unit
) {
    PraPdl3dProjectedPrimitive out;
    out.kind = node ? node->kind : PRA_PDL_3D_PART_TORSO;
    out.screen_x = 0.0;
    out.screen_y = 0.0;
    out.projected_rx = 0.0;
    out.projected_ry = 0.0;
    out.view_depth = 0.0;
    out.shaded_r = 0.0;
    out.shaded_g = 0.0;
    out.shaded_b = 0.0;
    out.specular_lobe = 0.0;
    out.visible = false;
    if (!node || !cam) return out;

    /* Head-stabilized cranial/nose parts strictly ignore rider lean offset */
    (void)rider_lean_y_offset;
    double applied_y = poodle_y_offset;

    PraPdl3dVec3 world_pos = {
        world_origin.x + node->local_center.x,
        world_origin.y + node->local_center.y + applied_y,
        world_origin.z + node->local_center.z
    };

    PraPdl3dVec3 delta = {
        world_pos.x - cam->position.x,
        world_pos.y - cam->position.y,
        world_pos.z - cam->position.z
    };
    PraPdl3dVec3 view_pos = pra_pdl_3d_rotate_yaw_pitch(delta, -cam->yaw_rad, -cam->pitch_rad);
    double depth = view_pos.z;
    if (depth <= cam->near_clip) return out;

    double focal = (cam->focal_length_px > 1.0) ? cam->focal_length_px : 520.0;
    out.screen_x = (cam->viewport_w * 0.5) + (view_pos.x * focal / depth);
    out.screen_y = (cam->viewport_h * 0.5) - (view_pos.y * focal / depth);
    out.projected_rx = fabs(node->radius_x * focal / depth);
    out.projected_ry = fabs(node->radius_y * focal / depth);
    out.view_depth = depth;

    PraPdl3dVec3 view_dir = pra_pdl_3d_vec_normalize(
        (PraPdl3dVec3){-delta.x, -delta.y, -delta.z}
    );
    PraPdl3dVec3 sun_dir = pra_pdl_3d_vec_normalize(sun_dir_unit);
    PraPdl3dVec3 approx_normal = pra_pdl_3d_vec_normalize(
        (PraPdl3dVec3){0.25 * view_dir.x + 0.5 * sun_dir.x, 0.85, 0.25 * view_dir.z + 0.5 * sun_dir.z}
    );
    PraPdl3dVec3 half_vec = pra_pdl_3d_vec_normalize((PraPdl3dVec3){
        view_dir.x + sun_dir.x,
        view_dir.y + sun_dir.y,
        view_dir.z + sun_dir.z
    });

    double ndl = pra_pdl_3d_vec_dot(approx_normal, sun_dir);
    double ndh = pra_pdl_3d_vec_dot(approx_normal, half_vec);
    double ndv = pra_pdl_3d_vec_dot(approx_normal, view_dir);

    double wrap = (node->kind == PRA_PDL_3D_PART_POMPOM) ? 0.55 : 0.35;
    double diffuse = pra_pdl_3d_subsurface_coat_wrap(ndl, wrap, 0.28);
    double f0 = (node->kind == PRA_PDL_3D_PART_CHARM) ? 0.65 : 0.045;
    double spec = pra_pdl_3d_ggx_ndf(ndh, node->roughness) * pra_pdl_3d_fresnel_schlick(ndv, f0);
    if (node->kind == PRA_PDL_3D_PART_DRY_NOSE) {
        spec *= 1.35; /* Warm dry nose mirror highlight */
    }
    spec = spec / (1.0 + 0.25 * spec);

    double ambient = 0.24;
    double light_sum = ambient + 0.76 * diffuse;
    out.shaded_r = clamp01(node->base_r * light_sum + spec * 0.45);
    out.shaded_g = clamp01(node->base_g * light_sum + spec * 0.45);
    out.shaded_b = clamp01(node->base_b * light_sum + spec * 0.45);
    out.specular_lobe = spec;
    out.visible = true;
    return out;
}

size_t pra_pdl_3d_sort_painters_depth(
    PraPdl3dProjectedPrimitive *items,
    size_t count
) {
    if (!items || count == 0u) return 0u;
    /* Insertion sort back-to-front (largest view_depth first) */
    for (size_t i = 1u; i < count; ++i) {
        PraPdl3dProjectedPrimitive key = items[i];
        size_t j = i;
        while (j > 0u && items[j - 1u].view_depth < key.view_depth) {
            items[j] = items[j - 1u];
            --j;
        }
        items[j] = key;
    }
    size_t vis = 0u;
    for (size_t i = 0u; i < count; ++i) {
        if (items[i].visible) ++vis;
    }
    return vis;
}
