/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "grooming_pompom.hpp"

namespace pra::poodles::grooming {

CoatGroomingSolver::CoatGroomingSolver(PraPdlCoatStyle style, double radius_cm)
    : spec_(pra_pdl_groom_get_spec(style, radius_cm)) {}

PraPdlSquashDeformation CoatGroomingSolver::EvalSquash(double vertical_squash) const noexcept {
    return pra_pdl_groom_conserve_volume(spec_.rest_radius_cm, vertical_squash);
}

std::vector<PraPdlHelixPoint> CoatGroomingSolver::SampleCurlStrand(
    uint32_t segments,
    double time_s,
    double poodle_y
) const {
    const uint32_t n = segments < 2u ? 2u : segments;
    std::vector<PraPdlHelixPoint> pts;
    pts.reserve(n);
    for (uint32_t i = 0u; i < n; ++i) {
        const double t = static_cast<double>(i) / static_cast<double>(n - 1u);
        pts.push_back(pra_pdl_groom_eval_curl(&spec_, t, time_s, poodle_y));
    }
    return pts;
}

void CoatGroomingSolver::StepEars(double ax_mps2, double ay_mps2, double dt_s) noexcept {
    pra_pdl_groom_step_ear_pendulum(&left_ear_, ax_mps2, ay_mps2, dt_s);
}

} // namespace pra::poodles::grooming
