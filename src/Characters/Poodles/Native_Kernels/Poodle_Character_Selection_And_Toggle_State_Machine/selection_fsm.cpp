/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "selection_fsm.hpp"

namespace pra::poodles::selection {

PoodleSelectionMachine::PoodleSelectionMachine(PraPdlMountId initial) {
    pra_pdl_sel_init(&state_, initial);
}

void PoodleSelectionMachine::ToggleBarkMode() noexcept {
    pra_pdl_sel_toggle_bark_preference(&state_);
}

void PoodleSelectionMachine::TransitionTo(PraPdlZoneScreen next_zone) noexcept {
    pra_pdl_sel_transition_zone(&state_, next_zone);
}

PraPdlInputDispatch PoodleSelectionMachine::HandleArrowKey(int32_t delta) noexcept {
    return pra_pdl_sel_route_arrow_key(&state_, delta);
}

PraPdlBarkSetting PoodleSelectionMachine::CurrentBark() const noexcept {
    return pra_pdl_sel_resolve_bark(&state_);
}

} // namespace pra::poodles::selection
