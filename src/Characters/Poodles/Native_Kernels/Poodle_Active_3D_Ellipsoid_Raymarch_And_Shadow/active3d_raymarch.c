/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "active3d_raymarch.h"

#include <math.h>

static PraPdlSdfVec3 sub3(PraPdlSdfVec3 a, PraPdlSdfVec3 b) {
    return (PraPdlSdfVec3){a.x - b.x, a.y - b.y, a.z - b.z};
}

static PraPdlSdfVec3 add3(PraPdlSdfVec3 a, PraPdlSdfVec3 b) {
    return (PraPdlSdfVec3){a.x + b.x, a.y + b.y, a.z + b.z};
}

static PraPdlSdfVec3 scale3(PraPdlSdfVec3 v, double s) {
    return (PraPdlSdfVec3){v.x * s, v.y * s, v.z * s};
}

static PraPdlSdfVec3 norm3(PraPdlSdfVec3 v) {
    double m = sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
    if (m < 1e-12) return (PraPdlSdfVec3){0.0, 1.0, 0.0};
    return scale3(v, 1.0 / m);
}

double pra_pdl_ray_smin(double a, double b, double k) {
    double kk = fmax(1e-5, k);
    double h = fmax(kk - fabs(a - b), 0.0) / kk;
    return fmin(a, b) - h * h * kk * 0.25;
}

double pra_pdl_ray_sd_ellipsoid(PraPdlSdfVec3 p, PraPdlSdfVec3 radii) {
    double rx = fmax(1e-4, radii.x), ry = fmax(1e-4, radii.y), rz = fmax(1e-4, radii.z);
    double k0 = sqrt((p.x / rx) * (p.x / rx) + (p.y / ry) * (p.y / ry) + (p.z / rz) * (p.z / rz));
    double k1 = sqrt((p.x / (rx * rx)) * (p.x / (rx * rx)) +
                     (p.y / (ry * ry)) * (p.y / (ry * ry)) +
                     (p.z / (rz * rz)) * (p.z / (rz * rz)));
    if (k0 < 1e-12) return -fmin(rx, fmin(ry, rz));
    return k0 * (k0 - 1.0) / fmax(1e-12, k1);
}

double pra_pdl_ray_sd_anatomy(PraPdlSdfVec3 p, const PraPdlAnatomyAssembly *a) {
    if (!a) return 100.0;
    PraPdlSdfVec3 torso_p = sub3(p, (PraPdlSdfVec3){0.0, a->poodle_y_offset, 0.0});
    double d_torso = pra_pdl_ray_sd_ellipsoid(torso_p, (PraPdlSdfVec3){a->torso_rx, a->torso_ry, a->torso_rz});

    /* Head Stability: strictly uses poodle_y_offset and excludes rider_lean_y_offset */
    PraPdlSdfVec3 head_p = sub3(p, (PraPdlSdfVec3){a->torso_rx * 0.85, a->poodle_y_offset + a->torso_ry * 1.15, 0.0});
    double d_head = pra_pdl_ray_sd_ellipsoid(head_p, (PraPdlSdfVec3){a->head_r, a->head_r * 1.06, a->head_r * 0.94});

    PraPdlSdfVec3 muz_p = sub3(p, (PraPdlSdfVec3){a->torso_rx * 0.85 + a->head_r + a->muzzle_len * 0.45,
                                                  a->poodle_y_offset + a->torso_ry * 1.05, 0.0});
    double d_muz = pra_pdl_ray_sd_ellipsoid(muz_p, (PraPdlSdfVec3){a->muzzle_len * 0.65, a->head_r * 0.46, a->head_r * 0.42});

    double tx = -a->torso_rx * 0.95 - 0.14 * cos(a->tail_angle_rad);
    double ty = a->poodle_y_offset + a->torso_ry * 0.45 + 0.14 * sin(a->tail_angle_rad);
    double d_tail = pra_pdl_ray_sd_ellipsoid(sub3(p, (PraPdlSdfVec3){tx, ty, 0.0}), (PraPdlSdfVec3){0.11, 0.11, 0.11});

    (void)a->rider_lean_y_offset;
    double u1 = pra_pdl_ray_smin(d_torso, d_head, a->blend_k);
    double u2 = pra_pdl_ray_smin(u1, d_muz, a->blend_k * 0.6);
    return pra_pdl_ray_smin(u2, d_tail, a->blend_k * 0.5);
}

PraPdlSdfVec3 pra_pdl_ray_estimate_normal(PraPdlSdfVec3 p, const PraPdlAnatomyAssembly *a) {
    const double eps = 0.0015;
    double dx = pra_pdl_ray_sd_anatomy((PraPdlSdfVec3){p.x + eps, p.y, p.z}, a) -
                pra_pdl_ray_sd_anatomy((PraPdlSdfVec3){p.x - eps, p.y, p.z}, a);
    double dy = pra_pdl_ray_sd_anatomy((PraPdlSdfVec3){p.x, p.y + eps, p.z}, a) -
                pra_pdl_ray_sd_anatomy((PraPdlSdfVec3){p.x, p.y - eps, p.z}, a);
    double dz = pra_pdl_ray_sd_anatomy((PraPdlSdfVec3){p.x, p.y, p.z + eps}, a) -
                pra_pdl_ray_sd_anatomy((PraPdlSdfVec3){p.x, p.y, p.z - eps}, a);
    return norm3((PraPdlSdfVec3){dx, dy, dz});
}

double pra_pdl_ray_soft_shadow(
    PraPdlSdfVec3 ro,
    PraPdlSdfVec3 light_dir,
    const PraPdlAnatomyAssembly *a,
    double k_hardness
) {
    PraPdlSdfVec3 ld = norm3(light_dir);
    double res = 1.0;
    double t = 0.02;
    for (uint32_t i = 0u; i < 24u; ++i) {
        double h = pra_pdl_ray_sd_anatomy(add3(ro, scale3(ld, t)), a);
        if (h < 0.0005) return 0.0;
        res = fmin(res, fmax(2.0, k_hardness) * h / t);
        t += fmax(0.01, fmin(0.35, h));
        if (t > 4.0) break;
    }
    return fmax(0.0, fmin(1.0, res));
}

PraPdlRayHit pra_pdl_ray_march(
    PraPdlSdfVec3 ro,
    PraPdlSdfVec3 rd,
    PraPdlSdfVec3 light_dir,
    const PraPdlAnatomyAssembly *a
) {
    PraPdlRayHit hit = {-1.0, 100.0, 1.0, 1.0, {0.0, 1.0, 0.0}};
    PraPdlSdfVec3 dir = norm3(rd);
    double t = 0.0;
    for (uint32_t i = 0u; i < 48u; ++i) {
        PraPdlSdfVec3 p = add3(ro, scale3(dir, t));
        double d = pra_pdl_ray_sd_anatomy(p, a);
        hit.sdf_val = d;
        if (d < 0.001) {
            hit.distance_m = t;
            hit.normal = pra_pdl_ray_estimate_normal(p, a);
            hit.soft_shadow = pra_pdl_ray_soft_shadow(add3(p, scale3(hit.normal, 0.003)), light_dir, a, 12.0);
            double occ = 0.0, w = 1.0;
            for (uint32_t step = 1u; step <= 4u; ++step) {
                double hr = 0.025 * (double)step;
                double dist = pra_pdl_ray_sd_anatomy(add3(p, scale3(hit.normal, hr)), a);
                occ += (hr - dist) * w;
                w *= 0.65;
            }
            hit.ambient_occlusion = fmax(0.15, fmin(1.0, 1.0 - 2.2 * occ));
            return hit;
        }
        t += d;
        if (t > 12.0) break;
    }
    return hit;
}
