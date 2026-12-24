/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — 3D Spherical Projection Engine (C++20 Header)
 */

#ifndef PRA_SPHERICAL_3D_ENGINE_HPP
#define PRA_SPHERICAL_3D_ENGINE_HPP

#include <cstdint>
#include <vector>

namespace pra::visuals::spherical3d {

enum class BodyPartGroup : std::uint8_t {
    TorsoOrLimb = 0,
    HeadOrNose = 1,
    RiderTorso = 2
};

struct Vec3 {
    double x{0.0};
    double y{0.0};
    double z{0.0};
};

struct Quat {
    double w{1.0};
    double x{0.0};
    double y{0.0};
    double z{0.0};

    [[nodiscard]] Quat normalized() const noexcept;
    [[nodiscard]] Vec3 rotate(const Vec3& v) const noexcept;
    static Quat fromEulerYxz(double yawRad, double pitchRad, double rollRad) noexcept;
};

struct Camera3D {
    Vec3 position{0.0, 4.0, -14.0};
    double yawRad{0.0};
    double pitchRad{0.0};
    double focalLengthPx{620.0};
    double viewportCenterX{640.0};
    double viewportCenterY{360.0};
    double nearClip{0.25};
    double farClip{500.0};
};

struct SpherePrimitive {
    std::uint32_t id{0};
    BodyPartGroup group{BodyPartGroup::TorsoOrLimb};
    Vec3 localCenter{};
    double radius{1.0};
};

struct ProjectedSphere {
    std::uint32_t id{0};
    double screenX{0.0};
    double screenY{0.0};
    double screenRadius{0.0};
    double viewDepth{0.0};
    bool visible{false};
};

class Spherical3DEngine {
public:
    static Vec3 applyHeadStabilityKinematics(
        BodyPartGroup group,
        const Vec3& localPos,
        double poodleYOffset,
        double riderYOffset,
        double riderLeanRad
    ) noexcept;

    static ProjectedSphere projectSphere(
        const Camera3D& cam,
        const SpherePrimitive& prim,
        const Quat& modelRot,
        const Vec3& modelOrigin,
        double poodleYOffset,
        double riderYOffset,
        double riderLeanRad
    ) noexcept;

    static void sortBackToFront(std::vector<ProjectedSphere>& spheres) noexcept;
};

} // namespace pra::visuals::spherical3d

#endif // PRA_SPHERICAL_3D_ENGINE_HPP
