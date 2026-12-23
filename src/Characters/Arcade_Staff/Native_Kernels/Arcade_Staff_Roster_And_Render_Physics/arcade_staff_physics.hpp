/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_ARC_STAFF_ROSTER_PHYSICS_HPP
#define PRA_ARC_STAFF_ROSTER_PHYSICS_HPP

#include "arcade_staff_physics.h"
#include <array>
#include <optional>

namespace pra::characters::arcade_staff {

class ArcadeStaffRosterEngine final {
public:
    static constexpr int kStaffCount = PRA_ARC_STAFF_COUNT;

    static std::optional<PraArcStaffSpec> findSpec(int32_t variantId) noexcept;

    static PraArcStaffRenderPose evaluatePose(
        int32_t variantId,
        double scale,
        double timeMs,
        double alcoveHeightFt
    ) noexcept;

    static std::array<double, PRA_ARC_STAFF_COUNT> allHeightsFeet() noexcept;

    static bool verifyRosterIntegrity() noexcept;
};

} // namespace pra::characters::arcade_staff

#endif // PRA_ARC_STAFF_ROSTER_PHYSICS_HPP
