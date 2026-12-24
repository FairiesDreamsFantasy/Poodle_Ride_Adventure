/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_SPHERICAL_3D_H
#define PRA_PDL_SPHERICAL_3D_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_3D_MAX_SPHERES 48u

typedef enum PraPdl3dPartKind {
    PRA_PDL_3D_PART_TORSO = 0,
    PRA_PDL_3D_PART_CRANIUM = 1,
    PRA_PDL_3D_PART_POMPOM = 2,
    PRA_PDL_3D_PART_PAW = 3,
    PRA_PDL_3D_PART_TAIL_45 = 4,
    PRA_PDL_3D_PART_DRY_NOSE = 5,
    PRA_PDL_3D_PART_CHARM = 6
} PraPdl3dPartKind;

typedef struct PraPdl3dVec3 {
    double x;
    double y;
    double z;
} PraPdl3dVec3;

typedef struct PraPdl3dSphereNode {
    PraPdl3dPartKind kind;
    PraPdl3dVec3 local_center;
    double radius_x;
    double radius_y;
    double radius_z;
    double base_r;
    double base_g;
    double base_b;
    double roughness;
    bool head_stabilized;
} PraPdl3dSphereNode;

typedef struct PraPdl3dCamera {
    PraPdl3dVec3 position;
    double yaw_rad;
    double pitch_rad;
    double focal_length_px;
    double viewport_w;
    double viewport_h;
    double near_clip;
} PraPdl3dCamera;

typedef struct PraPdl3dProjectedPrimitive {
    PraPdl3dPartKind kind;
    double screen_x;
    double screen_y;
    double projected_rx;
    double projected_ry;
    double view_depth;
    double shaded_r;
    double shaded_g;
    double shaded_b;
    double specular_lobe;
    bool visible;
} PraPdl3dProjectedPrimitive;

PraPdl3dVec3 pra_pdl_3d_rotate_yaw_pitch(PraPdl3dVec3 v, double yaw_rad, double pitch_rad);
PraPdl3dVec3 pra_pdl_3d_vec_normalize(PraPdl3dVec3 v);
double pra_pdl_3d_vec_dot(PraPdl3dVec3 a, PraPdl3dVec3 b);
double pra_pdl_3d_ggx_ndf(double ndh, double roughness);
double pra_pdl_3d_fresnel_schlick(double cos_theta, double f0);
double pra_pdl_3d_subsurface_coat_wrap(double ndl, double wrap_factor, double scatter_strength);
bool pra_pdl_3d_ray_ellipsoid_t(
    PraPdl3dVec3 ray_origin,
    PraPdl3dVec3 ray_dir,
    PraPdl3dVec3 center,
    PraPdl3dVec3 radii,
    double *out_t_near
);
PraPdl3dProjectedPrimitive pra_pdl_3d_project_and_shade(
    const PraPdl3dSphereNode *node,
    const PraPdl3dCamera *cam,
    PraPdl3dVec3 world_origin,
    double poodle_y_offset,
    double rider_lean_y_offset,
    PraPdl3dVec3 sun_dir_unit
);
size_t pra_pdl_3d_sort_painters_depth(
    PraPdl3dProjectedPrimitive *items,
    size_t count
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_SPHERICAL_3D_H */
