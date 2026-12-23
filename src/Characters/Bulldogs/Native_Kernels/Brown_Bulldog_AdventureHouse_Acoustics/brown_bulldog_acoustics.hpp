/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BLD_BROWN_BULLDOG_ACOUSTICS_HPP
#define PRA_BLD_BROWN_BULLDOG_ACOUSTICS_HPP

#include "brown_bulldog_acoustics.h"

namespace pra::characters::bulldog {

class BrownBulldogAcousticsEngine final {
public:
    static constexpr double kHeightInches = PRA_BLD_HEIGHT_INCHES;
    static constexpr double kCorridorYFt = PRA_BLD_TEA_ROOM_CORRIDOR_Y_FT;

    static PraBldNpcAcousticProfile evaluate(
        double npcYFt,
        double excitation01,
        double roomAbsorptionAlpha
    ) noexcept;

    static bool verifyInvariants() noexcept;
};

} // namespace pra::characters::bulldog

#endif // PRA_BLD_BROWN_BULLDOG_ACOUSTICS_HPP
