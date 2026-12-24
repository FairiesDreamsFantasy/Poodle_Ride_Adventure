/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "kitchen_staff_physics.hpp"

namespace pra::characters::kitchen_staff {

PraKitStaffRenderState KitchenStaffPatrolEngine::evaluatePose(
    PraKitStaffRole role,
    double scale,
    double timeMs,
    double distToDishwasherNorthWallFt
) noexcept {
    return pra_kit_staff_eval_pose(role, scale, timeMs, distToDishwasherNorthWallFt);
}

bool KitchenStaffPatrolEngine::verifyAllEightCooksCompliant() noexcept {
    return pra_kit_staff_verify_eight_cooks_compliant();
}

} // namespace pra::characters::kitchen_staff
