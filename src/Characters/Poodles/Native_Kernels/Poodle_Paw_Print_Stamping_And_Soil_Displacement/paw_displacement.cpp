/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "paw_displacement.hpp"

namespace pra::poodles::terramechanics {

PawPrintSolver::PawPrintSolver(double paw_width_m, bool is_anninne_amelia) noexcept
    : paw_width_m_(paw_width_m), is_anninne_amelia_(is_anninne_amelia) {}

PraPdlPawImpression PawPrintSolver::EvaluateStep(
    PraPdlGroundClass ground,
    double normal_force_n,
    bool pause_or_exit_guard
) const noexcept {
    return pra_pdl_paw_compute_impression(
        ground,
        normal_force_n,
        paw_width_m_,
        is_anninne_amelia_,
        pause_or_exit_guard
    );
}

} // namespace pra::poodles::terramechanics
