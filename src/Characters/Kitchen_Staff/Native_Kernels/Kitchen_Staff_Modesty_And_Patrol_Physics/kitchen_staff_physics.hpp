/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_KIT_STAFF_PATROL_PHYSICS_HPP
#define PRA_KIT_STAFF_PATROL_PHYSICS_HPP

#include "kitchen_staff_physics.h"

namespace pra::characters::kitchen_staff {

class KitchenStaffPatrolEngine final {
public:
    static constexpr int kCookCount = PRA_KIT_COOK_COUNT;

    static PraKitStaffRenderState evaluatePose(
        PraKitStaffRole role,
        double scale,
        double timeMs,
        double distToDishwasherNorthWallFt
    ) noexcept;

    static bool verifyAllEightCooksCompliant() noexcept;
};

} // namespace pra::characters::kitchen_staff

#endif // PRA_KIT_STAFF_PATROL_PHYSICS_HPP
