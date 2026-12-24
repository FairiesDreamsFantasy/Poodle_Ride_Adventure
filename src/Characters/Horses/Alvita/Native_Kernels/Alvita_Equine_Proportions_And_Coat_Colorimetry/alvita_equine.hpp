/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_ALV_EQUINE_PROPORTIONS_HPP
#define PRA_ALV_EQUINE_PROPORTIONS_HPP

#include "alvita_equine.h"

namespace pra::characters::alvita {

class AlvitaEquineSolver final {
public:
    static constexpr double kShoulderHeightFt = PRA_ALV_SHOULDER_HEIGHT_FT;
    static constexpr double kHeadHeightFt = PRA_ALV_HEAD_HEIGHT_FT;

    static double relativeLuminance(uint32_t hexRgb) noexcept;

    static PraAlvEquinePose evaluatePose(
        double gaitPhaseRad,
        double speedFps,
        double overheadClearanceFt
    ) noexcept;

    static bool verifyConstants() noexcept;
};

} // namespace pra::characters::alvita

#endif // PRA_ALV_EQUINE_PROPORTIONS_HPP
