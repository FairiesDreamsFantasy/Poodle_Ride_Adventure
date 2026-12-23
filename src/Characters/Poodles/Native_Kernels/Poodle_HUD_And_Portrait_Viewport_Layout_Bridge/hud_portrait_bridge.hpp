/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_HUD_PORTRAIT_BRIDGE_HPP
#define PRA_PDL_HUD_PORTRAIT_BRIDGE_HPP

#include "hud_portrait_bridge.h"

namespace pra::poodles::ui {

class PortraitViewportSolver final {
public:
    [[nodiscard]] static PraPdlPortraitLayout Compute(const PraPdlViewportRequest &req) noexcept;
};

} // namespace pra::poodles::ui

#endif /* PRA_PDL_HUD_PORTRAIT_BRIDGE_HPP */
