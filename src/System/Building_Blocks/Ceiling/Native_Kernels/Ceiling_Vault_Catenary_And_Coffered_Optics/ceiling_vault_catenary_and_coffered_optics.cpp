// SPDX-License-Identifier: GPL-3.0-or-later
#include "ceiling_vault_catenary_and_coffered_optics.hpp"

namespace poodleride::building_blocks::ceilingvaultkernel {

EvaluationResult Kernel::evaluate(double norm_x_01, double vault_rise_ft, double panel_depth_ft) noexcept {
    const PraBbClgVltState raw = ::pra_bb_clg_vlt_eval(norm_x_01, vault_rise_ft, panel_depth_ft);
    return EvaluationResult{
        raw.catenary_z_ft,
        raw.aspect_lux_factor,
        raw.vault_clearance_ok,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_clg_vlt_verify_invariants();
}

} // namespace poodleride::building_blocks::ceilingvaultkernel
