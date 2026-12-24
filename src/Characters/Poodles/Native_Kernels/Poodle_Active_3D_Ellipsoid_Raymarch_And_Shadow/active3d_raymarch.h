/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_ACTIVE3D_RAYMARCH_H
#define PRA_PDL_ACTIVE3D_RAYMARCH_H

#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_RAY_ANNINNE_TAIL_RAD 0.7853981633974483 /* 45 deg */

typedef struct PraPdlSdfVec3 {
    double x;
    double y;
    double z;
} PraPdlSdfVec3;

typedef struct PraPdlAnatomyAssembly {
    double torso_rx, torso_ry, torso_rz;
    double head_r;
    double muzzle_len;
    double tail_angle_rad;
    double poodle_y_offset;
    double rider_lean_y_offset;
    double blend_k;
} PraPdlAnatomyAssembly;

typedef struct PraPdlRayHit {
    double distance_m;
    double sdf_val;
    double soft_shadow;
    double ambient_occlusion;
    PraPdlSdfVec3 normal;
} PraPdlRayHit;

double pra_pdl_ray_smin(double a, double b, double k);
double pra_pdl_ray_sd_ellipsoid(PraPdlSdfVec3 p, PraPdlSdfVec3 radii);
double pra_pdl_ray_sd_anatomy(PraPdlSdfVec3 p, const PraPdlAnatomyAssembly *a);
PraPdlSdfVec3 pra_pdl_ray_estimate_normal(PraPdlSdfVec3 p, const PraPdlAnatomyAssembly *a);
double pra_pdl_ray_soft_shadow(
    PraPdlSdfVec3 ro,
    PraPdlSdfVec3 light_dir,
    const PraPdlAnatomyAssembly *a,
    double k_hardness
);
PraPdlRayHit pra_pdl_ray_march(
    PraPdlSdfVec3 ro,
    PraPdlSdfVec3 rd,
    PraPdlSdfVec3 light_dir,
    const PraPdlAnatomyAssembly *a
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_ACTIVE3D_RAYMARCH_H */
