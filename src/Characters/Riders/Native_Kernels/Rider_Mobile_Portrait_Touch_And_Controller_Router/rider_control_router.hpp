/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_RDR_TOUCH_AND_CONTROLLER_ROUTER_HPP
#define PRA_RDR_TOUCH_AND_CONTROLLER_ROUTER_HPP

#include "rider_control_router.h"

namespace pra::riders::controls {

class MobileAndControllerRouter final {
public:
    static constexpr double kCedellaTurnRateDegPerSec = 180.0;
    static constexpr double kSectorStepDeg = 45.0;

    static PraRdrControlRouterOutput route(const PraRdrControlRouterInput& input) noexcept;

    static bool shouldAnnounce45Deg(double prevYawDeg, double nextYawDeg) noexcept;
};

} // namespace pra::riders::controls

#endif // PRA_RDR_TOUCH_AND_CONTROLLER_ROUTER_HPP
