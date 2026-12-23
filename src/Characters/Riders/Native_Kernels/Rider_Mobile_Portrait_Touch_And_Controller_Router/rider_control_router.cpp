/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "rider_control_router.hpp"

namespace pra::riders::controls {

PraRdrControlRouterOutput MobileAndControllerRouter::route(
    const PraRdrControlRouterInput& input
) noexcept {
    return pra_rdr_ctrl_route_input(&input);
}

bool MobileAndControllerRouter::shouldAnnounce45Deg(
    double prevYawDeg,
    double nextYawDeg
) noexcept {
    return pra_rdr_ctrl_should_announce_45deg(prevYawDeg, nextYawDeg);
}

} // namespace pra::riders::controls
