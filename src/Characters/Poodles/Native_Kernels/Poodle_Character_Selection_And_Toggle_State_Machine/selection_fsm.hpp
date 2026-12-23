/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_SELECTION_TOGGLE_FSM_HPP
#define PRA_PDL_SELECTION_TOGGLE_FSM_HPP

#include "selection_fsm.h"

namespace pra::poodles::selection {

class PoodleSelectionMachine final {
public:
    explicit PoodleSelectionMachine(PraPdlMountId initial = PRA_PDL_MNT_ABIGAY);

    void ToggleBarkMode() noexcept;
    void TransitionTo(PraPdlZoneScreen next_zone) noexcept;
    [[nodiscard]] PraPdlInputDispatch HandleArrowKey(int32_t delta) noexcept;
    [[nodiscard]] PraPdlBarkSetting CurrentBark() const noexcept;
    [[nodiscard]] const PraPdlSelectionState &State() const noexcept { return state_; }

private:
    PraPdlSelectionState state_{};
};

} // namespace pra::poodles::selection

#endif /* PRA_PDL_SELECTION_TOGGLE_FSM_HPP */
