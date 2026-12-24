/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — 3D Linear Algebra, Quaternions, Raycasts & Splines Kernel (C++20 Header)
 */
#pragma once

#include <array>
#include <optional>
#include <span>
#include <utility>

namespace pra::engine::linalg {

struct Vec2 { double x = 0.0, y = 0.0; };
struct Vec3 {
    double x = 0.0, y = 0.0, z = 0.0;
    [[nodiscard]] Vec3 operator+(Vec3 o) const noexcept { return {x + o.x, y + o.y, z + o.z}; }
    [[nodiscard]] Vec3 operator-(Vec3 o) const noexcept { return {x - o.x, y - o.y, z - o.z}; }
    [[nodiscard]] Vec3 operator*(double s) const noexcept { return {x * s, y * s, z * s}; }
};

struct Quat { double w = 1.0, x = 0.0, y = 0.0, z = 0.0; };
struct Mat4 { std::array<double, 16> m{}; };

[[nodiscard]] double dot(Vec3 a, Vec3 b) noexcept;
[[nodiscard]] Vec3 cross(Vec3 a, Vec3 b) noexcept;
[[nodiscard]] double length(Vec3 a) noexcept;
[[nodiscard]] Vec3 normalize(Vec3 a) noexcept;
[[nodiscard]] Vec3 lerp(Vec3 a, Vec3 b, double t) noexcept;

[[nodiscard]] Quat quatFromAxisAngle(Vec3 axis, double angleRad) noexcept;
[[nodiscard]] Quat quatNormalize(Quat q) noexcept;
[[nodiscard]] Quat quatMul(Quat a, Quat b) noexcept;
[[nodiscard]] Vec3 quatRotate(Quat q, Vec3 v) noexcept;
[[nodiscard]] Quat quatSlerp(Quat a, Quat b, double t) noexcept;

[[nodiscard]] Mat4 mat4Identity() noexcept;
[[nodiscard]] Mat4 mat4Mul(const Mat4& a, const Mat4& b) noexcept;
[[nodiscard]] Mat4 mat4Translate(double tx, double ty, double tz) noexcept;
[[nodiscard]] Mat4 mat4Perspective(double fovYRad, double aspect, double zNear, double zFar) noexcept;
[[nodiscard]] Mat4 mat4LookAt(Vec3 eye, Vec3 target, Vec3 up) noexcept;
[[nodiscard]] Vec3 mat4TransformPoint(const Mat4& m, Vec3 p) noexcept;
[[nodiscard]] std::optional<Mat4> mat4Inverse(const Mat4& m) noexcept;

[[nodiscard]] std::optional<std::pair<double, double>> rayAabbIntersect(
    Vec3 origin, Vec3 dir, Vec3 bmin, Vec3 bmax) noexcept;
[[nodiscard]] std::optional<double> raySphereIntersect(
    Vec3 origin, Vec3 dir, Vec3 center, double radius) noexcept;
[[nodiscard]] bool pointInPolygonWinding(Vec2 p, std::span<const Vec2> verts) noexcept;

[[nodiscard]] Vec3 bezierCubicEval(Vec3 p0, Vec3 p1, Vec3 p2, Vec3 p3, double t) noexcept;
[[nodiscard]] Vec3 bezierCubicTangent(Vec3 p0, Vec3 p1, Vec3 p2, Vec3 p3, double t) noexcept;
[[nodiscard]] Vec3 catmullRomEval(Vec3 p0, Vec3 p1, Vec3 p2, Vec3 p3, double t) noexcept;
[[nodiscard]] double bezierCubicArcLength(Vec3 p0, Vec3 p1, Vec3 p2, Vec3 p3, int segments = 32) noexcept;

} // namespace pra::engine::linalg
