/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "alvita_equine.hpp"

namespace pra::characters::alvita {

double AlvitaEquineSolver::relativeLuminance(uint32_t hexRgb) noexcept {
    return pra_alv_equine_relative_luminance(hexRgb);
}

PraAlvEquinePose AlvitaEquineSolver::evaluatePose(
    double gaitPhaseRad,
    double speedFps,
    double overheadClearanceFt
) noexcept {
    return pra_alv_equine_eval_pose(gaitPhaseRad, speedFps, overheadClearanceFt);
}

bool AlvitaEquineSolver::verifyConstants() noexcept {
    return pra_alv_equine_verify_constants();
}

} // namespace pra::characters::alvita
