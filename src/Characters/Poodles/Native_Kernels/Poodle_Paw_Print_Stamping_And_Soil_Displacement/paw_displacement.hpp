/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_PAW_DISPLACEMENT_HPP
#define PRA_PDL_PAW_DISPLACEMENT_HPP

#include "paw_displacement.h"

namespace pra::poodles::terramechanics {

class PawPrintSolver final {
public:
    PawPrintSolver(double paw_width_m = 0.055, bool is_anninne_amelia = false) noexcept;

    [[nodiscard]] PraPdlPawImpression EvaluateStep(
        PraPdlGroundClass ground,
        double normal_force_n,
        bool pause_or_exit_guard
    ) const noexcept;

private:
    double paw_width_m_;
    bool is_anninne_amelia_;
};

} // namespace pra::poodles::terramechanics

#endif /* PRA_PDL_PAW_DISPLACEMENT_HPP */
