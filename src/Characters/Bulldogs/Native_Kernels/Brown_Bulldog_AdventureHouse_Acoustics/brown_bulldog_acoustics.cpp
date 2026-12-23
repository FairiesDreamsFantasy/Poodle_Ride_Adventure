/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "brown_bulldog_acoustics.hpp"

namespace pra::characters::bulldog {

PraBldNpcAcousticProfile BrownBulldogAcousticsEngine::evaluate(
    double npcYFt,
    double excitation01,
    double roomAbsorptionAlpha
) noexcept {
    return pra_bld_brown_eval_npc(npcYFt, excitation01, roomAbsorptionAlpha);
}

bool BrownBulldogAcousticsEngine::verifyInvariants() noexcept {
    return pra_bld_brown_verify_invariants();
}

} // namespace pra::characters::bulldog
