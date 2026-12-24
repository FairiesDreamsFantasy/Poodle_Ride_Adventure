// SPDX-License-Identifier: GPL-3.0-or-later
#include "tarcist_sky_and_cellar_ramp_geometry.hpp"

namespace poodleride::building_blocks::tarcistrampgeometry {

EvaluationResult Kernel::evaluate(double pos_x_ft, double rise_ft, double run_ft) noexcept {
    const PraBbRmpState raw = ::pra_bb_rmp_eval(pos_x_ft, rise_ft, run_ft);
    return EvaluationResult{
        raw.slope_deg,
        raw.grade_ratio,
        raw.within_19_5ft_lane,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_rmp_verify_invariants();
}

} // namespace poodleride::building_blocks::tarcistrampgeometry
