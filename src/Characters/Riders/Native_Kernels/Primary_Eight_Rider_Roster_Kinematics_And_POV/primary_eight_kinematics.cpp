/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "primary_eight_kinematics.hpp"

#include <cmath>

namespace pra::riders::primary {

std::optional<PraRdrPrimarySpec> PrimaryRiderKinematicsEngine::findSpec(PraRdrPrimaryId id) noexcept {
    const PraRdrPrimarySpec *raw = pra_rdr_primary_get_spec(id);
    if (!raw) return std::nullopt;
    return *raw;
}

SaddleKinematicsSnapshot PrimaryRiderKinematicsEngine::evaluate(
    PraRdrPrimaryId riderId,
    double poodleYOffset,
    double poodleHeadYBase,
    double leanForward01,
    double gallopPhaseRad,
    double speedFps
) noexcept {
    PraRdrSaddleKinematicsInput input{
        riderId,
        poodleYOffset,
        poodleHeadYBase,
        leanForward01,
        gallopPhaseRad,
        speedFps
    };
    PraRdrSaddleKinematicsFrame frame = pra_rdr_primary_eval_kinematics(&input);
    return SaddleKinematicsSnapshot{
        frame.rider_torso_y_offset,
        frame.rider_forward_pitch_deg,
        frame.stirrup_drop_in,
        frame.pov_camera_height_world,
        frame.pov_fov_deg,
        frame.collar_grasp_tension_n,
        frame.mounted_poodle_head_y,
        frame.head_stability_preserved,
        frame.compact_proportion_active
    };
}

std::array<double, 4> PrimaryRiderKinematicsEngine::computePovFrustumMetrics(
    const SaddleKinematicsSnapshot& snap,
    double aspectRatio
) noexcept {
    double safeAspect = aspectRatio > 0.2 ? aspectRatio : 1.7777778;
    double halfVFovRad = (snap.pov_fov_deg * 0.5) * (3.14159265358979323846 / 180.0);
    double tanHalfV = std::tan(halfVFovRad);
    double tanHalfH = tanHalfV * safeAspect;
    double horizonOffsetRad = snap.rider_forward_pitch_deg * (3.14159265358979323846 / 180.0);
    return {snap.pov_camera_height_world, tanHalfV, tanHalfH, horizonOffsetRad};
}

bool PrimaryRiderKinematicsEngine::verifyAllEightBabylonFree() noexcept {
    return pra_rdr_primary_verify_all_eight_babylon_free();
}

} // namespace pra::riders::primary
