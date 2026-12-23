// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstdint>
#include <vector>

namespace pra::poodles::render3d {

enum class PartKind : std::uint8_t {
    Torso = 0,
    Cranium = 1,
    PomPom = 2,
    Paw = 3,
    Tail45 = 4,
    DryNose = 5,
    Charm = 6
};

struct Vec3 {
    double x{};
    double y{};
    double z{};

    [[nodiscard]] double dot(const Vec3& o) const noexcept {
        return x * o.x + y * o.y + z * o.z;
    }
    [[nodiscard]] Vec3 normalized() const noexcept;
};

struct SphereNode {
    PartKind kind{PartKind::Torso};
    Vec3 localCenter{};
    Vec3 radii{1.0, 1.0, 1.0};
    double r{1.0}, g{1.0}, b{1.0};
    double roughness{0.45};
    bool headStabilized{true};
};

struct CameraRig {
    Vec3 position{};
    double yawRad{};
    double pitchRad{};
    double focalPx{520.0};
    double viewportW{1200.0};
    double viewportH{800.0};
    double nearClip{0.25};
};

struct ProjectedSphere {
    PartKind kind{PartKind::Torso};
    double screenX{};
    double screenY{};
    double rx{};
    double ry{};
    double depth{};
    double outR{};
    double outG{};
    double outB{};
    double specularLobe{};
    bool visible{false};
};

class Spherical3DProjector {
public:
    [[nodiscard]] static Vec3 rotateYawPitch(Vec3 v, double yawRad, double pitchRad) noexcept;
    [[nodiscard]] static double ggxNdf(double ndh, double roughness) noexcept;
    [[nodiscard]] static double schlickFresnel(double cosTheta, double f0) noexcept;
    [[nodiscard]] static ProjectedSphere projectNode(
        const SphereNode& node,
        const CameraRig& cam,
        Vec3 worldOrigin,
        double poodleYOffset,
        double riderLeanYOffset,
        Vec3 sunDirUnit
    ) noexcept;

    [[nodiscard]] static std::vector<ProjectedSphere> renderSortedFrame(
        const std::vector<SphereNode>& nodes,
        const CameraRig& cam,
        Vec3 worldOrigin,
        double poodleYOffset,
        double riderLeanYOffset,
        Vec3 sunDirUnit
    );
};

} // namespace pra::poodles::render3d
