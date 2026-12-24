/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — 3D Linear Algebra, Quaternions, Raycasts & Splines Kernel (C11 Header)
 */
#ifndef PRA_ENGINE_LINEAR_ALGEBRA_AND_SPLINES_H
#define PRA_ENGINE_LINEAR_ALGEBRA_AND_SPLINES_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef struct pra_v3 { double x, y, z; } pra_v3_t;
typedef struct pra_v2 { double x, y; } pra_v2_t;
typedef struct pra_quat { double w, x, y, z; } pra_quat_t;
typedef struct pra_mat4 { double m[16]; } pra_mat4_t; /* Column-major */

pra_v3_t pra_v3_add(pra_v3_t a, pra_v3_t b);
pra_v3_t pra_v3_sub(pra_v3_t a, pra_v3_t b);
pra_v3_t pra_v3_scale(pra_v3_t a, double s);
double pra_v3_dot(pra_v3_t a, pra_v3_t b);
pra_v3_t pra_v3_cross(pra_v3_t a, pra_v3_t b);
double pra_v3_length(pra_v3_t a);
pra_v3_t pra_v3_normalize(pra_v3_t a);
pra_v3_t pra_v3_lerp(pra_v3_t a, pra_v3_t b, double t);
pra_v3_t pra_v3_reflect(pra_v3_t v, pra_v3_t normal);

pra_quat_t pra_quat_identity(void);
pra_quat_t pra_quat_from_axis_angle(pra_v3_t axis, double angle_rad);
pra_quat_t pra_quat_normalize(pra_quat_t q);
pra_quat_t pra_quat_mul(pra_quat_t a, pra_quat_t b);
pra_quat_t pra_quat_conjugate(pra_quat_t q);
pra_v3_t pra_quat_rotate_v3(pra_quat_t q, pra_v3_t v);
pra_quat_t pra_quat_slerp(pra_quat_t a, pra_quat_t b, double t);

pra_mat4_t pra_mat4_identity(void);
pra_mat4_t pra_mat4_mul(const pra_mat4_t *a, const pra_mat4_t *b);
pra_mat4_t pra_mat4_translate(double tx, double ty, double tz);
pra_mat4_t pra_mat4_perspective(double fov_y_rad, double aspect, double z_near, double z_far);
pra_mat4_t pra_mat4_look_at(pra_v3_t eye, pra_v3_t target, pra_v3_t up);
pra_v3_t pra_mat4_transform_point(const pra_mat4_t *m, pra_v3_t p);
int pra_mat4_inverse(const pra_mat4_t *m, pra_mat4_t *out_inv);

int pra_ray_aabb_intersect(pra_v3_t origin, pra_v3_t dir, pra_v3_t bmin, pra_v3_t bmax,
                           double *out_tmin, double *out_tmax);
int pra_ray_sphere_intersect(pra_v3_t origin, pra_v3_t dir, pra_v3_t center, double radius,
                             double *out_t);
int pra_point_in_polygon_winding(pra_v2_t p, const pra_v2_t *verts, size_t count);

pra_v3_t pra_bezier_cubic_eval(pra_v3_t p0, pra_v3_t p1, pra_v3_t p2, pra_v3_t p3, double t);
pra_v3_t pra_bezier_cubic_tangent(pra_v3_t p0, pra_v3_t p1, pra_v3_t p2, pra_v3_t p3, double t);
pra_v3_t pra_catmull_rom_eval(pra_v3_t p0, pra_v3_t p1, pra_v3_t p2, pra_v3_t p3, double t);
double pra_bezier_cubic_arc_length(pra_v3_t p0, pra_v3_t p1, pra_v3_t p2, pra_v3_t p3, int32_t segments);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_LINEAR_ALGEBRA_AND_SPLINES_H */
