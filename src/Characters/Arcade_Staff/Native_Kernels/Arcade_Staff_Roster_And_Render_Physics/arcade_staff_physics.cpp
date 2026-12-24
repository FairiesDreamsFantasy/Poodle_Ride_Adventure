/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "arcade_staff_physics.hpp"

namespace pra::characters::arcade_staff {

std::optional<PraArcStaffSpec> ArcadeStaffRosterEngine::findSpec(int32_t variantId) noexcept {
    const PraArcStaffSpec *raw = pra_arc_staff_get_spec(variantId);
    if (!raw) return std::nullopt;
    return *raw;
}

PraArcStaffRenderPose ArcadeStaffRosterEngine::evaluatePose(
    int32_t variantId,
    double scale,
    double timeMs,
    double alcoveHeightFt
) noexcept {
    return pra_arc_staff_eval_pose(variantId, scale, timeMs, alcoveHeightFt);
}

std::array<double, PRA_ARC_STAFF_COUNT> ArcadeStaffRosterEngine::allHeightsFeet() noexcept {
    std::array<double, PRA_ARC_STAFF_COUNT> heights{};
    for (int32_t i = 0; i < PRA_ARC_STAFF_COUNT; ++i) {
        const PraArcStaffSpec *s = pra_arc_staff_get_spec(i + 1);
        heights[static_cast<std::size_t>(i)] = s ? s->height_feet : 0.0;
    }
    return heights;
}

bool ArcadeStaffRosterEngine::verifyRosterIntegrity() noexcept {
    return pra_arc_staff_verify_roster_integrity();
}

} // namespace pra::characters::arcade_staff
