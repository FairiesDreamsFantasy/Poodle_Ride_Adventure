/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_RDR_PRIMARY_EIGHT_KINEMATICS_HPP
#define PRA_RDR_PRIMARY_EIGHT_KINEMATICS_HPP

#include "primary_eight_kinematics.h"
#include <array>
#include <optional>

namespace pra::riders::primary {

struct SaddleKinematicsSnapshot {
    double rider_torso_y_offset;
    double rider_forward_pitch_deg;
    double stirrup_drop_in;
    double pov_camera_height_world;
    double pov_fov_deg;
    double collar_grasp_tension_n;
    double mounted_poodle_head_y;
    bool head_stability_preserved;
    bool compact_proportion_active;
};

class PrimaryRiderKinematicsEngine final {
public:
    static constexpr int kPrimaryCount = PRA_RDR_COUNT_PRIMARY;

    static std::optional<PraRdrPrimarySpec> findSpec(PraRdrPrimaryId id) noexcept;

    static SaddleKinematicsSnapshot evaluate(
        PraRdrPrimaryId riderId,
        double poodleYOffset,
        double poodleHeadYBase,
        double leanForward01,
        double gallopPhaseRad,
        double speedFps
    ) noexcept;

    static std::array<double, 4> computePovFrustumMetrics(
        const SaddleKinematicsSnapshot& snap,
        double aspectRatio
    ) noexcept;

    static bool verifyAllEightBabylonFree() noexcept;
};

} // namespace pra::riders::primary

#endif // PRA_RDR_PRIMARY_EIGHT_KINEMATICS_HPP
