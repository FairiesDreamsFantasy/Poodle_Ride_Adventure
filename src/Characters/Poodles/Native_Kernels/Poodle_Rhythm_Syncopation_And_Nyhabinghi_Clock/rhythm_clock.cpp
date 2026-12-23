/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "rhythm_clock.hpp"

namespace pra::poodles::rhythm {

NyhabinghiSequencer::NyhabinghiSequencer(PraPdlGaitCadence cadence, bool is_crafted_poodle) noexcept {
    pra_pdl_rhythm_init(&clock_, cadence, is_crafted_poodle);
}

PraPdlRhythmTick NyhabinghiSequencer::Advance(double dt_ms) noexcept {
    return pra_pdl_rhythm_advance(&clock_, dt_ms);
}

} // namespace pra::poodles::rhythm
