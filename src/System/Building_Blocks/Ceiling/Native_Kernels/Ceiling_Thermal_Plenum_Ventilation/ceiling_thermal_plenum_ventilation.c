/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "ceiling_thermal_plenum_ventilation.h"

#include <math.h>

PraBbClgPlnState pra_bb_clg_pln_eval(double volume_m3, double flow_m3_per_hr, double solar_gain_kw) {
    PraBbClgPlnState out;
    double vol = volume_m3 < 1.0 ? 1.0 : volume_m3;
    double flow = flow_m3_per_hr < 10.0 ? 10.0 : flow_m3_per_hr;
    out.air_changes_hr = flow / vol;
    double mass_flow = (flow / 3600.0) * PRA_BB_CLG_AIR_RHO;
    out.temp_rise_c = (solar_gain_kw < 0.0 ? 0.0 : solar_gain_kw) / (mass_flow * PRA_BB_CLG_SPEC_HEAT + 1e-6);
    out.plenum_cooled_ok = (out.air_changes_hr >= PRA_BB_CLG_MIN_ACH) && (out.temp_rise_c <= 8.0);
    return out;
}

bool pra_bb_clg_pln_verify_invariants(void) {
    PraBbClgPlnState p = pra_bb_clg_pln_eval(200.0, 1200.0, 1.5);
    return p.plenum_cooled_ok && fabs(p.air_changes_hr - 6.0) < 1e-6;
}
