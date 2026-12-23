/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "ceiling_vault_catenary_and_coffered_optics.h"

#include <math.h>

PraBbClgVltState pra_bb_clg_vlt_eval(double norm_x_01, double vault_rise_ft, double panel_depth_ft) {
    PraBbClgVltState out;
    double nx = norm_x_01 < -1.0 ? -1.0 : (norm_x_01 > 1.0 ? 1.0 : norm_x_01);
    double vr = vault_rise_ft < 0.0 ? 0.0 : vault_rise_ft;
    out.catenary_z_ft = PRA_BB_CLG_BASE_H_FT + vr * (1.0 - nx * nx);
    out.aspect_lux_factor = 0.85 + 0.10 * (1.0 - nx * nx) - panel_depth_ft * 0.02;
    out.vault_clearance_ok = out.catenary_z_ft >= PRA_BB_CLG_BASE_H_FT && out.aspect_lux_factor > 0.5;
    return out;
}

bool pra_bb_clg_vlt_verify_invariants(void) {
    PraBbClgVltState p = pra_bb_clg_vlt_eval(0.0, 4.0, 0.5);
    return p.vault_clearance_ok && fabs(p.catenary_z_ft - 14.0) < 1e-6;
}
