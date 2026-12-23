// SPDX-License-Identifier: GPL-3.0-or-later
#include "spherical_3d.hpp"

#include <algorithm>
#include <cmath>
#include <numbers>

namespace pra::poodles::render3d {

Vec3 Vec3::normalized() const noexcept {
    const double l2 = x * x + y * y + z * z;
    if (l2 <= 1e-18) return Vec3{0.0, 1.0, 0.0};
    const double inv = 1.0 / std::sqrt(l2);
    return Vec3{x * inv, y * inv, z * inv};
}

Vec3 Spherical3DProjector::rotateYawPitch(Vec3 v, double yawRad, double pitchRad) noexcept {
    const double cy = std::cos(yawRad);
    const double sy = std::sin(yawRad);
    const double cp = std::cos(pitchRad);
    const double sp = std::sin(pitchRad);
    const double x1 = v.x * cy + v.z * sy;
    const double z1 = -v.x * sy + v.z * cy;
    return Vec3{x1, v.y * cp - z1 * sp, v.y * sp + z1 * cp};
}

double Spherical3DProjector::ggxNdf(double ndh, double roughness) noexcept {
    const double n = std::clamp(ndh, 0.0, 1.0);
    const double r = std::max(roughness, 0.04);
    const double a = r * r;
    const double a2 = a * a;
    const double denom = (n * n) * (a2 - 1.0) + 1.0;
    return a2 / (std::numbers::pi * denom * denom + 1e-12);
}

double Spherical3DProjector::schlickFresnel(double cosTheta, double f0) noexcept {
    const double c = std::clamp(cosTheta, 0.0, 1.0);
    const double f = std::clamp(f0, 0.0, 1.0);
    return f + (1.0 - f) * std::pow(1.0 - c, 5.0);
}

ProjectedSphere Spherical3DProjector::projectNode(
    const SphereNode& node,
    const CameraRig& cam,
    Vec3 worldOrigin,
    double poodleYOffset,
    double riderLeanYOffset,
    Vec3 sunDirUnit
) noexcept {
    (void)riderLeanYOffset;
    const Vec3 wp{
        worldOrigin.x + node.localCenter.x,
        worldOrigin.y + node.localCenter.y + poodleYOffset,
        worldOrigin.z + node.localCenter.z
    };
    const Vec3 delta{wp.x - cam.position.x, wp.y - cam.position.y, wp.z - cam.position.z};
    const Vec3 viewPos = rotateYawPitch(delta, -cam.yawRad, -cam.pitchRad);
    if (viewPos.z <= cam.nearClip) {
        return ProjectedSphere{.kind = node.kind, .visible = false};
    }

    const double focal = std::max(cam.focalPx, 1.0);
    const double invZ = focal / viewPos.z;
    const Vec3 viewDir = Vec3{-delta.x, -delta.y, -delta.z}.normalized();
    const Vec3 sunDir = sunDirUnit.normalized();
    const Vec3 normal = Vec3{
        0.25 * viewDir.x + 0.5 * sunDir.x,
        0.85,
        0.25 * viewDir.z + 0.5 * sunDir.z
    }.normalized();
    const Vec3 halfVec = Vec3{viewDir.x + sunDir.x, viewDir.y + sunDir.y, viewDir.z + sunDir.z}.normalized();

    const double ndl = normal.dot(sunDir);
    const double ndh = normal.dot(halfVec);
    const double ndv = normal.dot(viewDir);
    const double wrap = (node.kind == PartKind::PomPom) ? 0.55 : 0.35;
    const double diffuse = std::clamp((ndl + wrap) / (1.0 + wrap), 0.0, 1.0);
    const double f0 = (node.kind == PartKind::Charm) ? 0.65 : 0.045;
    double spec = ggxNdf(ndh, node.roughness) * schlickFresnel(ndv, f0);
    if (node.kind == PartKind::DryNose) spec *= 1.35;
    spec = spec / (1.0 + 0.25 * spec);

    const double lightSum = 0.24 + 0.76 * diffuse;
    return ProjectedSphere{
        .kind = node.kind,
        .screenX = cam.viewportW * 0.5 + viewPos.x * invZ,
        .screenY = cam.viewportH * 0.5 - viewPos.y * invZ,
        .rx = std::abs(node.radii.x * invZ),
        .ry = std::abs(node.radii.y * invZ),
        .depth = viewPos.z,
        .outR = std::clamp(node.r * lightSum + spec * 0.45, 0.0, 1.0),
        .outG = std::clamp(node.g * lightSum + spec * 0.45, 0.0, 1.0),
        .outB = std::clamp(node.b * lightSum + spec * 0.45, 0.0, 1.0),
        .specularLobe = spec,
        .visible = true
    };
}

std::vector<ProjectedSphere> Spherical3DProjector::renderSortedFrame(
    const std::vector<SphereNode>& nodes,
    const CameraRig& cam,
    Vec3 worldOrigin,
    double poodleYOffset,
    double riderLeanYOffset,
    Vec3 sunDirUnit
) {
    std::vector<ProjectedSphere> out;
    out.reserve(nodes.size());
    for (const auto& n : nodes) {
        auto p = projectNode(n, cam, worldOrigin, poodleYOffset, riderLeanYOffset, sunDirUnit);
        if (p.visible) out.push_back(p);
    }
    std::sort(out.begin(), out.end(), [](const ProjectedSphere& a, const ProjectedSphere& b) {
        return a.depth > b.depth;
    });
    return out;
}

} // namespace pra::poodles::render3d
