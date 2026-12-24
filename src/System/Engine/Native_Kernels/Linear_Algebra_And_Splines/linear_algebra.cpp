/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — 3D Linear Algebra, Quaternions, Raycasts & Splines Kernel (C++20)
 */
#include "linear_algebra.hpp"

#include <algorithm>
#include <cmath>

namespace pra::engine::linalg {

double dot(Vec3 a, Vec3 b) noexcept { return a.x * b.x + a.y * b.y + a.z * b.z; }
Vec3 cross(Vec3 a, Vec3 b) noexcept {
    return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x};
}
double length(Vec3 a) noexcept { return std::sqrt(dot(a, a)); }
Vec3 normalize(Vec3 a) noexcept {
    const double l = length(a);
    return (std::isfinite(l) && l > 1e-12) ? (a * (1.0 / l)) : Vec3{};
}
Vec3 lerp(Vec3 a, Vec3 b, double t) noexcept {
    const double u = std::clamp(t, 0.0, 1.0);
    return {std::lerp(a.x, b.x, u), std::lerp(a.y, b.y, u), std::lerp(a.z, b.z, u)};
}

Quat quatNormalize(Quat q) noexcept {
    const double n = std::sqrt(q.w * q.w + q.x * q.x + q.y * q.y + q.z * q.z);
    if (!std::isfinite(n) || n <= 1e-12) return Quat{};
    return {q.w / n, q.x / n, q.y / n, q.z / n};
}

Quat quatFromAxisAngle(Vec3 axis, double angleRad) noexcept {
    const Vec3 a = normalize(axis);
    const double h = angleRad * 0.5;
    const double s = std::sin(h);
    return quatNormalize({std::cos(h), a.x * s, a.y * s, a.z * s});
}

Quat quatMul(Quat a, Quat b) noexcept {
    return {
        a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
        a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
        a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
        a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w
    };
}

Vec3 quatRotate(Quat q, Vec3 v) noexcept {
    const Quat uq = quatNormalize(q);
    const Vec3 qv{uq.x, uq.y, uq.z};
    const Vec3 t = cross(qv, v) * 2.0;
    return v + (t * uq.w) + cross(qv, t);
}

Quat quatSlerp(Quat a, Quat b, double t) noexcept {
    const Quat qa = quatNormalize(a);
    Quat qb = quatNormalize(b);
    const double u = std::clamp(t, 0.0, 1.0);
    double d = qa.w * qb.w + qa.x * qb.x + qa.y * qb.y + qa.z * qb.z;
    if (d < 0.0) { d = -d; qb = {-qb.w, -qb.x, -qb.y, -qb.z}; }
    if (d > 0.9995) {
        return quatNormalize({std::lerp(qa.w, qb.w, u), std::lerp(qa.x, qb.x, u),
                              std::lerp(qa.y, qb.y, u), std::lerp(qa.z, qb.z, u)});
    }
    const double theta = std::acos(std::clamp(d, -1.0, 1.0));
    const double st = std::sin(theta);
    const double wa = std::sin((1.0 - u) * theta) / st;
    const double wb = std::sin(u * theta) / st;
    return {wa * qa.w + wb * qb.w, wa * qa.x + wb * qb.x, wa * qa.y + wb * qb.y, wa * qa.z + wb * qb.z};
}

Mat4 mat4Identity() noexcept {
    Mat4 r{};
    r.m[0] = r.m[5] = r.m[10] = r.m[15] = 1.0;
    return r;
}

Mat4 mat4Mul(const Mat4& a, const Mat4& b) noexcept {
    Mat4 r{};
    for (std::size_t col = 0; col < 4; ++col) {
        for (std::size_t row = 0; row < 4; ++row) {
            double s = 0.0;
            for (std::size_t k = 0; k < 4; ++k) s += a.m[k * 4 + row] * b.m[col * 4 + k];
            r.m[col * 4 + row] = s;
        }
    }
    return r;
}

Mat4 mat4Translate(double tx, double ty, double tz) noexcept {
    Mat4 r = mat4Identity();
    r.m[12] = tx; r.m[13] = ty; r.m[14] = tz;
    return r;
}

Mat4 mat4Perspective(double fovYRad, double aspect, double zNear, double zFar) noexcept {
    Mat4 r{};
    const double f = 1.0 / std::tan(std::clamp(fovYRad, 0.05, 3.0) * 0.5);
    const double asp = (std::isfinite(aspect) && aspect > 1e-4) ? aspect : 1.0;
    const double zn = std::max(1e-4, zNear);
    const double zf = std::max(zn + 1e-3, zFar);
    r.m[0] = f / asp;
    r.m[5] = f;
    r.m[10] = (zf + zn) / (zn - zf);
    r.m[11] = -1.0;
    r.m[14] = (2.0 * zf * zn) / (zn - zf);
    return r;
}

Mat4 mat4LookAt(Vec3 eye, Vec3 target, Vec3 up) noexcept {
    const Vec3 f = normalize(target - eye);
    const Vec3 s = normalize(cross(f, up));
    const Vec3 u = cross(s, f);
    Mat4 r = mat4Identity();
    r.m[0] = s.x; r.m[4] = s.y; r.m[8] = s.z;
    r.m[1] = u.x; r.m[5] = u.y; r.m[9] = u.z;
    r.m[2] = -f.x; r.m[6] = -f.y; r.m[10] = -f.z;
    r.m[12] = -dot(s, eye); r.m[13] = -dot(u, eye); r.m[14] = dot(f, eye);
    return r;
}

Vec3 mat4TransformPoint(const Mat4& mat, Vec3 p) noexcept {
    const auto& m = mat.m;
    double x = m[0]*p.x + m[4]*p.y + m[8]*p.z + m[12];
    double y = m[1]*p.x + m[5]*p.y + m[9]*p.z + m[13];
    double z = m[2]*p.x + m[6]*p.y + m[10]*p.z + m[14];
    double w = m[3]*p.x + m[7]*p.y + m[11]*p.z + m[15];
    if (std::fabs(w) > 1e-12) { x /= w; y /= w; z /= w; }
    return {x, y, z};
}

std::optional<Mat4> mat4Inverse(const Mat4& mat) noexcept {
    const auto& m = mat.m;
    Mat4 inv{};
    auto& o = inv.m;
    o[0]  =  m[5]*m[10]*m[15] - m[5]*m[11]*m[14] - m[9]*m[6]*m[15] + m[9]*m[7]*m[14] + m[13]*m[6]*m[11] - m[13]*m[7]*m[10];
    o[4]  = -m[4]*m[10]*m[15] + m[4]*m[11]*m[14] + m[8]*m[6]*m[15] - m[8]*m[7]*m[14] - m[12]*m[6]*m[11] + m[12]*m[7]*m[10];
    o[8]  =  m[4]*m[9]*m[15]  - m[4]*m[11]*m[13] - m[8]*m[5]*m[15] + m[8]*m[7]*m[13] + m[12]*m[5]*m[11] - m[12]*m[7]*m[9];
    o[12] = -m[4]*m[9]*m[14]  + m[4]*m[10]*m[13] + m[8]*m[5]*m[14] - m[8]*m[6]*m[13] - m[12]*m[5]*m[10] + m[12]*m[6]*m[9];
    o[1]  = -m[1]*m[10]*m[15] + m[1]*m[11]*m[14] + m[9]*m[2]*m[15] - m[9]*m[3]*m[14] - m[13]*m[2]*m[11] + m[13]*m[3]*m[10];
    o[5]  =  m[0]*m[10]*m[15] - m[0]*m[11]*m[14] - m[8]*m[2]*m[15] + m[8]*m[3]*m[14] + m[12]*m[2]*m[11] - m[12]*m[3]*m[10];
    o[9]  = -m[0]*m[9]*m[15]  + m[0]*m[11]*m[13] + m[8]*m[1]*m[15] - m[8]*m[3]*m[13] - m[12]*m[1]*m[11] + m[12]*m[3]*m[9];
    o[13] =  m[0]*m[9]*m[14]  - m[0]*m[10]*m[13] - m[8]*m[1]*m[14] + m[8]*m[2]*m[13] + m[12]*m[1]*m[10] - m[12]*m[2]*m[9];
    o[2]  =  m[1]*m[6]*m[15]  - m[1]*m[7]*m[14]  - m[5]*m[2]*m[15] + m[5]*m[3]*m[14] + m[13]*m[2]*m[7]  - m[13]*m[3]*m[6];
    o[6]  = -m[0]*m[6]*m[15]  + m[0]*m[7]*m[14]  + m[4]*m[2]*m[15] - m[4]*m[3]*m[14] - m[12]*m[2]*m[7]  + m[12]*m[3]*m[6];
    o[10] =  m[0]*m[5]*m[15]  - m[0]*m[7]*m[13]  - m[4]*m[1]*m[15] + m[4]*m[3]*m[13] + m[12]*m[1]*m[7]  - m[12]*m[3]*m[5];
    o[14] = -m[0]*m[5]*m[14]  + m[0]*m[6]*m[13]  + m[4]*m[1]*m[14] - m[4]*m[2]*m[13] - m[12]*m[1]*m[6]  + m[12]*m[2]*m[5];
    o[3]  = -m[1]*m[6]*m[11]  + m[1]*m[7]*m[10]  + m[5]*m[2]*m[11] - m[5]*m[3]*m[10] - m[9]*m[2]*m[7]   + m[9]*m[3]*m[6];
    o[7]  =  m[0]*m[6]*m[11]  - m[0]*m[7]*m[10]  - m[4]*m[2]*m[11] + m[4]*m[3]*m[10] + m[8]*m[2]*m[7]   - m[8]*m[3]*m[6];
    o[11] = -m[0]*m[5]*m[11]  + m[0]*m[7]*m[9]   + m[4]*m[1]*m[11] - m[4]*m[3]*m[9]  - m[8]*m[1]*m[7]   + m[8]*m[3]*m[5];
    o[15] =  m[0]*m[5]*m[10]  - m[0]*m[6]*m[9]   - m[4]*m[1]*m[10] + m[4]*m[2]*m[9]  + m[8]*m[1]*m[6]   - m[8]*m[2]*m[5];

    const double det = m[0]*o[0] + m[1]*o[4] + m[2]*o[8] + m[3]*o[12];
    if (!std::isfinite(det) || std::fabs(det) < 1e-12) return std::nullopt;
    for (double& v : o) v /= det;
    return inv;
}

std::optional<std::pair<double, double>> rayAabbIntersect(Vec3 origin, Vec3 dir, Vec3 bmin, Vec3 bmax) noexcept {
    double tmin = -1e30, tmax = 1e30;
    const double o[3] = {origin.x, origin.y, origin.z};
    const double d[3] = {dir.x, dir.y, dir.z};
    const double lo[3] = {bmin.x, bmin.y, bmin.z};
    const double hi[3] = {bmax.x, bmax.y, bmax.z};
    for (int i = 0; i < 3; ++i) {
        if (std::fabs(d[i]) < 1e-12) {
            if (o[i] < lo[i] || o[i] > hi[i]) return std::nullopt;
        } else {
            double t1 = (lo[i] - o[i]) / d[i];
            double t2 = (hi[i] - o[i]) / d[i];
            if (t1 > t2) std::swap(t1, t2);
            tmin = std::max(tmin, t1);
            tmax = std::min(tmax, t2);
            if (tmin > tmax) return std::nullopt;
        }
    }
    if (tmax < 0.0) return std::nullopt;
    return std::make_pair(std::max(0.0, tmin), tmax);
}

std::optional<double> raySphereIntersect(Vec3 origin, Vec3 dir, Vec3 center, double radius) noexcept {
    if (radius <= 0.0) return std::nullopt;
    const Vec3 oc = origin - center;
    const double a = dot(dir, dir);
    if (a < 1e-12) return std::nullopt;
    const double b = 2.0 * dot(oc, dir);
    const double c = dot(oc, oc) - radius * radius;
    const double disc = b * b - 4.0 * a * c;
    if (disc < 0.0) return std::nullopt;
    const double s = std::sqrt(disc);
    const double t0 = (-b - s) / (2.0 * a);
    const double t1 = (-b + s) / (2.0 * a);
    const double t = (t0 >= 0.0) ? t0 : t1;
    return (t >= 0.0) ? std::optional<double>{t} : std::nullopt;
}

bool pointInPolygonWinding(Vec2 p, std::span<const Vec2> verts) noexcept {
    if (verts.size() < 3) return false;
    auto isLeft = [](Vec2 a, Vec2 b, Vec2 q) {
        return (b.x - a.x) * (q.y - a.y) - (q.x - a.x) * (b.y - a.y);
    };
    int wn = 0;
    for (std::size_t i = 0; i < verts.size(); ++i) {
        const Vec2 a = verts[i], b = verts[(i + 1) % verts.size()];
        if (a.y <= p.y) { if (b.y > p.y && isLeft(a, b, p) > 0.0) ++wn; }
        else { if (b.y <= p.y && isLeft(a, b, p) < 0.0) --wn; }
    }
    return wn != 0;
}

Vec3 bezierCubicEval(Vec3 p0, Vec3 p1, Vec3 p2, Vec3 p3, double t) noexcept {
    const double u = std::clamp(t, 0.0, 1.0);
    const double iu = 1.0 - u;
    return p0 * (iu * iu * iu) + p1 * (3.0 * iu * iu * u) + p2 * (3.0 * iu * u * u) + p3 * (u * u * u);
}

Vec3 bezierCubicTangent(Vec3 p0, Vec3 p1, Vec3 p2, Vec3 p3, double t) noexcept {
    const double u = std::clamp(t, 0.0, 1.0);
    const double iu = 1.0 - u;
    return (p1 - p0) * (3.0 * iu * iu) + (p2 - p1) * (6.0 * iu * u) + (p3 - p2) * (3.0 * u * u);
}

Vec3 catmullRomEval(Vec3 p0, Vec3 p1, Vec3 p2, Vec3 p3, double t) noexcept {
    const double u = std::clamp(t, 0.0, 1.0);
    const double u2 = u * u, u3 = u2 * u;
    return ((p1 * 2.0) + (p2 - p0) * u
          + (p0 * 2.0 - p1 * 5.0 + p2 * 4.0 - p3) * u2
          + (p1 * 3.0 - p0 - p2 * 3.0 + p3) * u3) * 0.5;
}

double bezierCubicArcLength(Vec3 p0, Vec3 p1, Vec3 p2, Vec3 p3, int segments) noexcept {
    const int n = std::clamp(segments, 4, 1024);
    double total = 0.0;
    Vec3 prev = p0;
    for (int i = 1; i <= n; ++i) {
        const Vec3 cur = bezierCubicEval(p0, p1, p2, p3, static_cast<double>(i) / static_cast<double>(n));
        total += length(cur - prev);
        prev = cur;
    }
    return total;
}

} // namespace pra::engine::linalg
