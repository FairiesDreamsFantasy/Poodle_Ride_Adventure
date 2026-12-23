/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "hud_portrait_bridge.hpp"

namespace pra::poodles::ui {

PraPdlPortraitLayout PortraitViewportSolver::Compute(const PraPdlViewportRequest &req) noexcept {
    return pra_pdl_hud_compute_layout(&req);
}

} // namespace pra::poodles::ui
