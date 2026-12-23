/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — 3D Spherical Projection & Head Stability Kernel (C11 Header)
 * Quaternion orientation, spherical primitive perspective projection,
 * Head Stability invariant (poodleYOffset independent of riderYOffset), and Z-sorting.
 */

#ifndef PRA_SPHERICAL_3D_KERNEL_H
#define PRA_SPHERICAL_3D_KERNEL_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef enum pra_body_part_group {
    PRA_PART_TORSO_OR_LIMB = 0,
    PRA_PART_HEAD_OR_NOSE  = 1,
    PRA_PART_RIDER_TORSO   = 2
} pra_body_part_group_t;

typedef struct pra_vec3 {
    double x;
    double y;
    double z;
} pra_vec3_t;

typedef struct pra_quat {
    double w;
    double x;
    double y;
    double z;
} pra_quat_t;

typedef struct pra_camera_3d {
    pra_vec3_t position;
    double yaw_rad;
    double pitch_rad;
    double focal_length_px;
    double viewport_center_x;
    double viewport_center_y;
    double near_clip;
    double far_clip;
} pra_camera_3d_t;

typedef struct pra_sphere_primitive {
    uint32_t id;
    pra_body_part_group_t group;
    pra_vec3_t local_center;
    double radius;
} pra_sphere_primitive_t;

typedef struct pra_projected_sphere {
    uint32_t id;
    double screen_x;
    double screen_y;
    double screen_radius;
    double view_depth;
    bool visible;
} pra_projected_sphere_t;

pra_quat_t pra_quat_from_euler_yxz(double yaw_rad, double pitch_rad, double roll_rad);
pra_quat_t pra_quat_normalize(pra_quat_t q);
pra_vec3_t pra_quat_rotate_vec3(pra_quat_t q, pra_vec3_t v);

pra_vec3_t pra_apply_head_stability_kinematics(
    pra_body_part_group_t group,
    pra_vec3_t local_pos,
    double poodle_y_offset,
    double rider_y_offset,
    double rider_lean_rad
);

void pra_project_sphere(
    const pra_camera_3d_t *cam,
    const pra_sphere_primitive_t *prim,
    pra_quat_t model_rot,
    pra_vec3_t model_origin,
    double poodle_y_offset,
    double rider_y_offset,
    double rider_lean_rad,
    pra_projected_sphere_t *out
);

void pra_sort_projected_spheres_back_to_front(
    pra_projected_sphere_t *spheres,
    size_t count
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SPHERICAL_3D_KERNEL_H */
