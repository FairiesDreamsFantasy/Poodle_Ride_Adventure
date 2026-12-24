/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_RHYTHM_NYHABINGHI_CLOCK_HPP
#define PRA_PDL_RHYTHM_NYHABINGHI_CLOCK_HPP

#include "rhythm_clock.h"

namespace pra::poodles::rhythm {

class NyhabinghiSequencer final {
public:
    NyhabinghiSequencer(PraPdlGaitCadence cadence, bool is_crafted_poodle) noexcept;

    [[nodiscard]] PraPdlRhythmTick Advance(double dt_ms) noexcept;
    void SetCadence(PraPdlGaitCadence cadence) noexcept { clock_.cadence = cadence; }
    [[nodiscard]] const PraPdlRhythmClock &Clock() const noexcept { return clock_; }

private:
    PraPdlRhythmClock clock_{};
};

} // namespace pra::poodles::rhythm

#endif /* PRA_PDL_RHYTHM_NYHABINGHI_CLOCK_HPP */
