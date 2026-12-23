/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — 3D Spherical Projection Engine (C++20 Implementation)
 */

#include "spherical_3d_engine.hpp"

#include <algorithm>
#include <cmath>

namespace pra::visuals::spherical3d {

Quat Quat::normalized() const noexcept {
    const double mag = std::sqrt(w * w + x * x + y * y + z * z);
    if (mag < 1e-12) {
        return Quat{};
    }
    const double inv = 1.0 / mag;
    return Quat{w * inv, x * inv, y * inv, z * inv};
}

Quat Quat::fromEulerYxz(double yawRad, double pitchRad, double rollRad) noexcept {
    const double cy = std::cos(yawRad * 0.5);
    const double sy = std::sin(yawRad * 0.5);
    const double cp = std::cos(pitchRad * 0.5);
    const double sp = std::sin(pitchRad * 0.5);
    const double cr = std::cos(rollRad * 0.5);
    const double sr = std::sin(rollRad * 0.5);

    return Quat{
        cy * cp * cr + sy * sp * sr,
        cy * sp * cr + sy * cp * sr,
        sy * cp * cr - cy * sp * sr,
        cy * cp * sr - sy * sp * cr
    }.normalized();
}

Vec3 Quat::rotate(const Vec3& v) const noexcept {
    const double tx = 2.0 * (y * v.z - z * v.y);
    const double ty = 2.0 * (z * v.x - x * v.z);
    const double tz = 2.0 * (x * v.y - y * v.x);
    return Vec3{
        v.x + w * tx + (y * tz - z * ty),
        v.y + w * ty + (z * tx - x * tz),
        v.z + w * tz + (x * ty - y * tx)
    };
}

Vec3 Spherical3DEngine::applyHeadStabilityKinematics(
    BodyPartGroup group,
    const Vec3& localPos,
    double poodleYOffset,
    double riderYOffset,
    double riderLeanRad
) noexcept {
    Vec3 pos = localPos;
    if (group == BodyPartGroup::HeadOrNose) {
        pos.y += poodleYOffset;
    } else if (group == BodyPartGroup::RiderTorso) {
        const double c = std::cos(riderLeanRad);
        const double s = std::sin(riderLeanRad);
        const double ry = pos.y * c - pos.z * s;
        const double rz = pos.y * s + pos.z * c;
        pos.y = ry + poodleYOffset + riderYOffset;
        pos.z = rz;
    } else {
        pos.y += poodleYOffset;
    }
    return pos;
}

ProjectedSphere Spherical3DEngine::projectSphere(
    const Camera3D& cam,
    const SpherePrimitive& prim,
    const Quat& modelRot,
    const Vec3& modelOrigin,
    double poodleYOffset,
    double riderYOffset,
    double riderLeanRad
) noexcept {
    ProjectedSphere out{};
    out.id = prim.id;

    const Vec3 kin = applyHeadStabilityKinematics(
        prim.group, prim.localCenter, poodleYOffset, riderYOffset, riderLeanRad
    );
    const Vec3 rot = modelRot.rotate(kin);
    const double dx = rot.x + modelOrigin.x - cam.position.x;
    const double dy = rot.y + modelOrigin.y - cam.position.y;
    const double dz = rot.z + modelOrigin.z - cam.position.z;

    const double cy = std::cos(-cam.yawRad);
    const double sy = std::sin(-cam.yawRad);
    const double vx1 = dx * cy - dz * sy;
    const double vz1 = dx * sy + dz * cy;

    const double cp = std::cos(-cam.pitchRad);
    const double sp = std::sin(-cam.pitchRad);
    const double vy = dy * cp - vz1 * sp;
    const double vz = dy * sp + vz1 * cp;

    out.viewDepth = vz;
    if (vz <= cam.nearClip || vz >= cam.farClip) {
        out.visible = false;
        return out;
    }

    const double invZ = cam.focalLengthPx / vz;
    out.screenX = cam.viewportCenterX + vx1 * invZ;
    out.screenY = cam.viewportCenterY - vy * invZ;
    out.screenRadius = prim.radius * invZ;
    out.visible = out.screenRadius > 0.25;
    return out;
}

void Spherical3DEngine::sortBackToFront(std::vector<ProjectedSphere>& spheres) noexcept {
    std::stable_sort(
        spheres.begin(),
        spheres.end(),
        [](const ProjectedSphere& a, const ProjectedSphere& b) {
            return a.viewDepth > b.viewDepth;
        }
    );
}

} // namespace pra::visuals::spherical3d
