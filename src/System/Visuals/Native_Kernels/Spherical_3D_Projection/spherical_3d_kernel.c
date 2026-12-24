/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — 3D Spherical Projection & Head Stability Kernel (C11 Implementation)
 */

#include "spherical_3d_kernel.h"

#include <math.h>
#include <string.h>

pra_quat_t pra_quat_normalize(pra_quat_t q) {
    double mag = sqrt(q.w * q.w + q.x * q.x + q.y * q.y + q.z * q.z);
    if (mag < 1e-12) {
        pra_quat_t id = {1.0, 0.0, 0.0, 0.0};
        return id;
    }
    double inv = 1.0 / mag;
    pra_quat_t out = {q.w * inv, q.x * inv, q.y * inv, q.z * inv};
    return out;
}

pra_quat_t pra_quat_from_euler_yxz(double yaw_rad, double pitch_rad, double roll_rad) {
    double cy = cos(yaw_rad * 0.5);
    double sy = sin(yaw_rad * 0.5);
    double cp = cos(pitch_rad * 0.5);
    double sp = sin(pitch_rad * 0.5);
    double cr = cos(roll_rad * 0.5);
    double sr = sin(roll_rad * 0.5);

    pra_quat_t q;
    q.w = cy * cp * cr + sy * sp * sr;
    q.x = cy * sp * cr + sy * cp * sr;
    q.y = sy * cp * cr - cy * sp * sr;
    q.z = cy * cp * sr - sy * sp * cr;
    return pra_quat_normalize(q);
}

pra_vec3_t pra_quat_rotate_vec3(pra_quat_t q, pra_vec3_t v) {
    /* v' = v + 2 * cross(q.xyz, cross(q.xyz, v) + q.w * v) */
    double tx = 2.0 * (q.y * v.z - q.z * v.y);
    double ty = 2.0 * (q.z * v.x - q.x * v.z);
    double tz = 2.0 * (q.x * v.y - q.y * v.x);

    pra_vec3_t out;
    out.x = v.x + q.w * tx + (q.y * tz - q.z * ty);
    out.y = v.y + q.w * ty + (q.z * tx - q.x * tz);
    out.z = v.z + q.w * tz + (q.x * ty - q.y * tx);
    return out;
}

pra_vec3_t pra_apply_head_stability_kinematics(
    pra_body_part_group_t group,
    pra_vec3_t local_pos,
    double poodle_y_offset,
    double rider_y_offset,
    double rider_lean_rad
) {
    pra_vec3_t pos = local_pos;
    if (group == PRA_PART_HEAD_OR_NOSE) {
        /* Head Stability Standardization: strictly decoupled from rider_y_offset and lean */
        pos.y += poodle_y_offset;
    } else if (group == PRA_PART_RIDER_TORSO) {
        double c = cos(rider_lean_rad);
        double s = sin(rider_lean_rad);
        double ry = pos.y * c - pos.z * s;
        double rz = pos.y * s + pos.z * c;
        pos.y = ry + poodle_y_offset + rider_y_offset;
        pos.z = rz;
    } else {
        pos.y += poodle_y_offset;
    }
    return pos;
}

void pra_project_sphere(
    const pra_camera_3d_t *cam,
    const pra_sphere_primitive_t *prim,
    pra_quat_t model_rot,
    pra_vec3_t model_origin,
    double poodle_y_offset,
    double rider_y_offset,
    double rider_lean_rad,
    pra_projected_sphere_t *out
) {
    if (!cam || !prim || !out) {
        return;
    }
    memset(out, 0, sizeof(*out));
    out->id = prim->id;

    pra_vec3_t kin = pra_apply_head_stability_kinematics(
        prim->group,
        prim->local_center,
        poodle_y_offset,
        rider_y_offset,
        rider_lean_rad
    );
    pra_vec3_t rotated = pra_quat_rotate_vec3(model_rot, kin);
    pra_vec3_t world = {
        rotated.x + model_origin.x,
        rotated.y + model_origin.y,
        rotated.z + model_origin.z
    };

    /* Transform world point into camera view space */
    double dx = world.x - cam->position.x;
    double dy = world.y - cam->position.y;
    double dz = world.z - cam->position.z;

    double cy = cos(-cam->yaw_rad);
    double sy = sin(-cam->yaw_rad);
    double vx1 = dx * cy - dz * sy;
    double vz1 = dx * sy + dz * cy;

    double cp = cos(-cam->pitch_rad);
    double sp = sin(-cam->pitch_rad);
    double vy = dy * cp - vz1 * sp;
    double vz = dy * sp + vz1 * cp;

    out->view_depth = vz;
    if (vz <= cam->near_clip || vz >= cam->far_clip) {
        out->visible = false;
        return;
    }

    double inv_z = cam->focal_length_px / vz;
    out->screen_x = cam->viewport_center_x + vx1 * inv_z;
    out->screen_y = cam->viewport_center_y - vy * inv_z;
    out->screen_radius = prim->radius * inv_z;
    out->visible = (out->screen_radius > 0.25);
}

void pra_sort_projected_spheres_back_to_front(
    pra_projected_sphere_t *spheres,
    size_t count
) {
    if (!spheres || count < 2u) {
        return;
    }
    /* Deterministic insertion sort (fast & allocation-free for typical 16..64 poodle spheres) */
    for (size_t i = 1u; i < count; ++i) {
        pra_projected_sphere_t key = spheres[i];
        size_t j = i;
        while (j > 0u && spheres[j - 1u].view_depth < key.view_depth) {
            spheres[j] = spheres[j - 1u];
            --j;
        }
        spheres[j] = key;
    }
}
