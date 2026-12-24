/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — 3D Linear Algebra, Quaternions, Raycasts & Splines Kernel (C11)
 */
#include "linear_algebra.h"
#include <math.h>
#include <string.h>

static double clamp_d(double v, double lo, double hi) {
    if (v < lo) return lo;
    if (v > hi) return hi;
    return v;
}

pra_v3_t pra_v3_add(pra_v3_t a, pra_v3_t b) { return (pra_v3_t){ a.x + b.x, a.y + b.y, a.z + b.z }; }
pra_v3_t pra_v3_sub(pra_v3_t a, pra_v3_t b) { return (pra_v3_t){ a.x - b.x, a.y - b.y, a.z - b.z }; }
pra_v3_t pra_v3_scale(pra_v3_t a, double s) { return (pra_v3_t){ a.x * s, a.y * s, a.z * s }; }
double pra_v3_dot(pra_v3_t a, pra_v3_t b) { return a.x * b.x + a.y * b.y + a.z * b.z; }

pra_v3_t pra_v3_cross(pra_v3_t a, pra_v3_t b) {
    return (pra_v3_t){
        a.y * b.z - a.z * b.y,
        a.z * b.x - a.x * b.z,
        a.x * b.y - a.y * b.x
    };
}

double pra_v3_length(pra_v3_t a) { return sqrt(pra_v3_dot(a, a)); }

pra_v3_t pra_v3_normalize(pra_v3_t a) {
    double len = pra_v3_length(a);
    if (!isfinite(len) || len <= 1e-12) return (pra_v3_t){ 0.0, 0.0, 0.0 };
    return pra_v3_scale(a, 1.0 / len);
}

pra_v3_t pra_v3_lerp(pra_v3_t a, pra_v3_t b, double t) {
    double u = clamp_d(t, 0.0, 1.0);
    return (pra_v3_t){ a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, a.z + (b.z - a.z) * u };
}

pra_v3_t pra_v3_reflect(pra_v3_t v, pra_v3_t normal) {
    pra_v3_t n = pra_v3_normalize(normal);
    double d = 2.0 * pra_v3_dot(v, n);
    return pra_v3_sub(v, pra_v3_scale(n, d));
}

pra_quat_t pra_quat_identity(void) { return (pra_quat_t){ 1.0, 0.0, 0.0, 0.0 }; }

pra_quat_t pra_quat_normalize(pra_quat_t q) {
    double n = sqrt(q.w * q.w + q.x * q.x + q.y * q.y + q.z * q.z);
    if (!isfinite(n) || n <= 1e-12) return pra_quat_identity();
    return (pra_quat_t){ q.w / n, q.x / n, q.y / n, q.z / n };
}

pra_quat_t pra_quat_from_axis_angle(pra_v3_t axis, double angle_rad) {
    pra_v3_t a = pra_v3_normalize(axis);
    double half = angle_rad * 0.5;
    double s = sin(half);
    return pra_quat_normalize((pra_quat_t){ cos(half), a.x * s, a.y * s, a.z * s });
}

pra_quat_t pra_quat_mul(pra_quat_t a, pra_quat_t b) {
    return (pra_quat_t){
        a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
        a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
        a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
        a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w
    };
}

pra_quat_t pra_quat_conjugate(pra_quat_t q) {
    return (pra_quat_t){ q.w, -q.x, -q.y, -q.z };
}

pra_v3_t pra_quat_rotate_v3(pra_quat_t q, pra_v3_t v) {
    pra_quat_t uq = pra_quat_normalize(q);
    pra_v3_t qv = { uq.x, uq.y, uq.z };
    pra_v3_t t = pra_v3_scale(pra_v3_cross(qv, v), 2.0);
    return pra_v3_add(pra_v3_add(v, pra_v3_scale(t, uq.w)), pra_v3_cross(qv, t));
}

pra_quat_t pra_quat_slerp(pra_quat_t a, pra_quat_t b, double t) {
    pra_quat_t qa = pra_quat_normalize(a);
    pra_quat_t qb = pra_quat_normalize(b);
    double u = clamp_d(t, 0.0, 1.0);
    double dot = qa.w * qb.w + qa.x * qb.x + qa.y * qb.y + qa.z * qb.z;
    if (dot < 0.0) {
        dot = -dot;
        qb.w = -qb.w; qb.x = -qb.x; qb.y = -qb.y; qb.z = -qb.z;
    }
    if (dot > 0.9995) {
        return pra_quat_normalize((pra_quat_t){
            qa.w + u * (qb.w - qa.w),
            qa.x + u * (qb.x - qa.x),
            qa.y + u * (qb.y - qa.y),
            qa.z + u * (qb.z - qa.z)
        });
    }
    double theta = acos(clamp_d(dot, -1.0, 1.0));
    double sin_theta = sin(theta);
    double wa = sin((1.0 - u) * theta) / sin_theta;
    double wb = sin(u * theta) / sin_theta;
    return (pra_quat_t){
        wa * qa.w + wb * qb.w,
        wa * qa.x + wb * qb.x,
        wa * qa.y + wb * qb.y,
        wa * qa.z + wb * qb.z
    };
}

pra_mat4_t pra_mat4_identity(void) {
    pra_mat4_t r;
    memset(&r, 0, sizeof(r));
    r.m[0] = r.m[5] = r.m[10] = r.m[15] = 1.0;
    return r;
}

pra_mat4_t pra_mat4_mul(const pra_mat4_t *a, const pra_mat4_t *b) {
    pra_mat4_t r;
    memset(&r, 0, sizeof(r));
    if (!a || !b) return r;
    for (int col = 0; col < 4; ++col) {
        for (int row = 0; row < 4; ++row) {
            double s = 0.0;
            for (int k = 0; k < 4; ++k) {
                s += a->m[k * 4 + row] * b->m[col * 4 + k];
            }
            r.m[col * 4 + row] = s;
        }
    }
    return r;
}

pra_mat4_t pra_mat4_translate(double tx, double ty, double tz) {
    pra_mat4_t r = pra_mat4_identity();
    r.m[12] = tx; r.m[13] = ty; r.m[14] = tz;
    return r;
}

pra_mat4_t pra_mat4_perspective(double fov_y_rad, double aspect, double z_near, double z_far) {
    pra_mat4_t r;
    memset(&r, 0, sizeof(r));
    double f = 1.0 / tan(clamp_d(fov_y_rad, 0.05, 3.0) * 0.5);
    double asp = (isfinite(aspect) && aspect > 1e-4) ? aspect : 1.0;
    double zn = (z_near > 1e-4) ? z_near : 0.1;
    double zf = (z_far > zn + 1e-3) ? z_far : zn + 1000.0;
    r.m[0] = f / asp;
    r.m[5] = f;
    r.m[10] = (zf + zn) / (zn - zf);
    r.m[11] = -1.0;
    r.m[14] = (2.0 * zf * zn) / (zn - zf);
    return r;
}

pra_mat4_t pra_mat4_look_at(pra_v3_t eye, pra_v3_t target, pra_v3_t up) {
    pra_v3_t f = pra_v3_normalize(pra_v3_sub(target, eye));
    pra_v3_t s = pra_v3_normalize(pra_v3_cross(f, up));
    pra_v3_t u = pra_v3_cross(s, f);
    pra_mat4_t r = pra_mat4_identity();
    r.m[0] = s.x;  r.m[4] = s.y;  r.m[8]  = s.z;
    r.m[1] = u.x;  r.m[5] = u.y;  r.m[9]  = u.z;
    r.m[2] = -f.x; r.m[6] = -f.y; r.m[10] = -f.z;
    r.m[12] = -pra_v3_dot(s, eye);
    r.m[13] = -pra_v3_dot(u, eye);
    r.m[14] =  pra_v3_dot(f, eye);
    return r;
}

pra_v3_t pra_mat4_transform_point(const pra_mat4_t *m, pra_v3_t p) {
    if (!m) return p;
    double x = m->m[0] * p.x + m->m[4] * p.y + m->m[8]  * p.z + m->m[12];
    double y = m->m[1] * p.x + m->m[5] * p.y + m->m[9]  * p.z + m->m[13];
    double z = m->m[2] * p.x + m->m[6] * p.y + m->m[10] * p.z + m->m[14];
    double w = m->m[3] * p.x + m->m[7] * p.y + m->m[11] * p.z + m->m[15];
    if (fabs(w) > 1e-12) { x /= w; y /= w; z /= w; }
    return (pra_v3_t){ x, y, z };
}

int pra_mat4_inverse(const pra_mat4_t *mat, pra_mat4_t *out_inv) {
    if (!mat || !out_inv) return -1;
    const double *m = mat->m;
    double inv[16];
    inv[0]  =  m[5]*m[10]*m[15] - m[5]*m[11]*m[14] - m[9]*m[6]*m[15] + m[9]*m[7]*m[14] + m[13]*m[6]*m[11] - m[13]*m[7]*m[10];
    inv[4]  = -m[4]*m[10]*m[15] + m[4]*m[11]*m[14] + m[8]*m[6]*m[15] - m[8]*m[7]*m[14] - m[12]*m[6]*m[11] + m[12]*m[7]*m[10];
    inv[8]  =  m[4]*m[9]*m[15]  - m[4]*m[11]*m[13] - m[8]*m[5]*m[15] + m[8]*m[7]*m[13] + m[12]*m[5]*m[11] - m[12]*m[7]*m[9];
    inv[12] = -m[4]*m[9]*m[14]  + m[4]*m[10]*m[13] + m[8]*m[5]*m[14] - m[8]*m[6]*m[13] - m[12]*m[5]*m[10] + m[12]*m[6]*m[9];
    inv[1]  = -m[1]*m[10]*m[15] + m[1]*m[11]*m[14] + m[9]*m[2]*m[15] - m[9]*m[3]*m[14] - m[13]*m[2]*m[11] + m[13]*m[3]*m[10];
    inv[5]  =  m[0]*m[10]*m[15] - m[0]*m[11]*m[14] - m[8]*m[2]*m[15] + m[8]*m[3]*m[14] + m[12]*m[2]*m[11] - m[12]*m[3]*m[10];
    inv[9]  = -m[0]*m[9]*m[15]  + m[0]*m[11]*m[13] + m[8]*m[1]*m[15] - m[8]*m[3]*m[13] - m[12]*m[1]*m[11] + m[12]*m[3]*m[9];
    inv[13] =  m[0]*m[9]*m[14]  - m[0]*m[10]*m[13] - m[8]*m[1]*m[14] + m[8]*m[2]*m[13] + m[12]*m[1]*m[10] - m[12]*m[2]*m[9];
    inv[2]  =  m[1]*m[6]*m[15]  - m[1]*m[7]*m[14]  - m[5]*m[2]*m[15] + m[5]*m[3]*m[14] + m[13]*m[2]*m[7]  - m[13]*m[3]*m[6];
    inv[6]  = -m[0]*m[6]*m[15]  + m[0]*m[7]*m[14]  + m[4]*m[2]*m[15] - m[4]*m[3]*m[14] - m[12]*m[2]*m[7]  + m[12]*m[3]*m[6];
    inv[10] =  m[0]*m[5]*m[15]  - m[0]*m[7]*m[13]  - m[4]*m[1]*m[15] + m[4]*m[3]*m[13] + m[12]*m[1]*m[7]  - m[12]*m[3]*m[5];
    inv[14] = -m[0]*m[5]*m[14]  + m[0]*m[6]*m[13]  + m[4]*m[1]*m[14] - m[4]*m[2]*m[13] - m[12]*m[1]*m[6]  + m[12]*m[2]*m[5];
    inv[3]  = -m[1]*m[6]*m[11]  + m[1]*m[7]*m[10]  + m[5]*m[2]*m[11] - m[5]*m[3]*m[10] - m[9]*m[2]*m[7]   + m[9]*m[3]*m[6];
    inv[7]  =  m[0]*m[6]*m[11]  - m[0]*m[7]*m[10]  - m[4]*m[2]*m[11] + m[4]*m[3]*m[10] + m[8]*m[2]*m[7]   - m[8]*m[3]*m[6];
    inv[11] = -m[0]*m[5]*m[11]  + m[0]*m[7]*m[9]   + m[4]*m[1]*m[11] - m[4]*m[3]*m[9]  - m[8]*m[1]*m[7]   + m[8]*m[3]*m[5];
    inv[15] =  m[0]*m[5]*m[10]  - m[0]*m[6]*m[9]   - m[4]*m[1]*m[10] + m[4]*m[2]*m[9]  + m[8]*m[1]*m[6]   - m[8]*m[2]*m[5];

    double det = m[0]*inv[0] + m[1]*inv[4] + m[2]*inv[8] + m[3]*inv[12];
    if (!isfinite(det) || fabs(det) < 1e-12) return -2;
    double inv_det = 1.0 / det;
    for (int i = 0; i < 16; ++i) out_inv->m[i] = inv[i] * inv_det;
    return 0;
}

int pra_ray_aabb_intersect(pra_v3_t origin, pra_v3_t dir, pra_v3_t bmin, pra_v3_t bmax,
                           double *out_tmin, double *out_tmax) {
    double tmin = -1e30, tmax = 1e30;
    const double o[3] = { origin.x, origin.y, origin.z };
    const double d[3] = { dir.x, dir.y, dir.z };
    const double lo[3] = { bmin.x, bmin.y, bmin.z };
    const double hi[3] = { bmax.x, bmax.y, bmax.z };
    for (int i = 0; i < 3; ++i) {
        if (fabs(d[i]) < 1e-12) {
            if (o[i] < lo[i] || o[i] > hi[i]) return 0;
        } else {
            double t1 = (lo[i] - o[i]) / d[i];
            double t2 = (hi[i] - o[i]) / d[i];
            if (t1 > t2) { double tmp = t1; t1 = t2; t2 = tmp; }
            if (t1 > tmin) tmin = t1;
            if (t2 < tmax) tmax = t2;
            if (tmin > tmax) return 0;
        }
    }
    if (tmax < 0.0) return 0;
    if (out_tmin) *out_tmin = tmin > 0.0 ? tmin : 0.0;
    if (out_tmax) *out_tmax = tmax;
    return 1;
}

int pra_ray_sphere_intersect(pra_v3_t origin, pra_v3_t dir, pra_v3_t center, double radius, double *out_t) {
    if (radius <= 0.0) return 0;
    pra_v3_t oc = pra_v3_sub(origin, center);
    double a = pra_v3_dot(dir, dir);
    if (a < 1e-12) return 0;
    double b = 2.0 * pra_v3_dot(oc, dir);
    double c = pra_v3_dot(oc, oc) - radius * radius;
    double disc = b * b - 4.0 * a * c;
    if (disc < 0.0) return 0;
    double s = sqrt(disc);
    double t0 = (-b - s) / (2.0 * a);
    double t1 = (-b + s) / (2.0 * a);
    double t = (t0 >= 0.0) ? t0 : t1;
    if (t < 0.0) return 0;
    if (out_t) *out_t = t;
    return 1;
}

static double is_left_2d(pra_v2_t a, pra_v2_t b, pra_v2_t p) {
    return (b.x - a.x) * (p.y - a.y) - (p.x - a.x) * (b.y - a.y);
}

int pra_point_in_polygon_winding(pra_v2_t p, const pra_v2_t *verts, size_t count) {
    if (!verts || count < 3) return 0;
    int wn = 0;
    for (size_t i = 0; i < count; ++i) {
        pra_v2_t a = verts[i];
        pra_v2_t b = verts[(i + 1) % count];
        if (a.y <= p.y) {
            if (b.y > p.y && is_left_2d(a, b, p) > 0.0) ++wn;
        } else {
            if (b.y <= p.y && is_left_2d(a, b, p) < 0.0) --wn;
        }
    }
    return wn != 0 ? 1 : 0;
}

pra_v3_t pra_bezier_cubic_eval(pra_v3_t p0, pra_v3_t p1, pra_v3_t p2, pra_v3_t p3, double t) {
    double u = clamp_d(t, 0.0, 1.0);
    double iu = 1.0 - u;
    double b0 = iu * iu * iu;
    double b1 = 3.0 * iu * iu * u;
    double b2 = 3.0 * iu * u * u;
    double b3 = u * u * u;
    return (pra_v3_t){
        b0 * p0.x + b1 * p1.x + b2 * p2.x + b3 * p3.x,
        b0 * p0.y + b1 * p1.y + b2 * p2.y + b3 * p3.y,
        b0 * p0.z + b1 * p1.z + b2 * p2.z + b3 * p3.z
    };
}

pra_v3_t pra_bezier_cubic_tangent(pra_v3_t p0, pra_v3_t p1, pra_v3_t p2, pra_v3_t p3, double t) {
    double u = clamp_d(t, 0.0, 1.0);
    double iu = 1.0 - u;
    pra_v3_t a = pra_v3_scale(pra_v3_sub(p1, p0), 3.0 * iu * iu);
    pra_v3_t b = pra_v3_scale(pra_v3_sub(p2, p1), 6.0 * iu * u);
    pra_v3_t c = pra_v3_scale(pra_v3_sub(p3, p2), 3.0 * u * u);
    return pra_v3_add(pra_v3_add(a, b), c);
}

pra_v3_t pra_catmull_rom_eval(pra_v3_t p0, pra_v3_t p1, pra_v3_t p2, pra_v3_t p3, double t) {
    double u = clamp_d(t, 0.0, 1.0);
    double u2 = u * u, u3 = u2 * u;
    return (pra_v3_t){
        0.5 * ((2.0*p1.x) + (-p0.x + p2.x)*u + (2.0*p0.x - 5.0*p1.x + 4.0*p2.x - p3.x)*u2 + (-p0.x + 3.0*p1.x - 3.0*p2.x + p3.x)*u3),
        0.5 * ((2.0*p1.y) + (-p0.y + p2.y)*u + (2.0*p0.y - 5.0*p1.y + 4.0*p2.y - p3.y)*u2 + (-p0.y + 3.0*p1.y - 3.0*p2.y + p3.y)*u3),
        0.5 * ((2.0*p1.z) + (-p0.z + p2.z)*u + (2.0*p0.z - 5.0*p1.z + 4.0*p2.z - p3.z)*u2 + (-p0.z + 3.0*p1.z - 3.0*p2.z + p3.z)*u3)
    };
}

double pra_bezier_cubic_arc_length(pra_v3_t p0, pra_v3_t p1, pra_v3_t p2, pra_v3_t p3, int32_t segments) {
    int32_t n = (segments < 4) ? 4 : ((segments > 1024) ? 1024 : segments);
    double total = 0.0;
    pra_v3_t prev = p0;
    for (int32_t i = 1; i <= n; ++i) {
        pra_v3_t cur = pra_bezier_cubic_eval(p0, p1, p2, p3, (double)i / (double)n);
        total += pra_v3_length(pra_v3_sub(cur, prev));
        prev = cur;
    }
    return total;
}
