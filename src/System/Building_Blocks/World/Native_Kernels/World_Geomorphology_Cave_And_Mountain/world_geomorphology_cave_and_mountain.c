/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "world_geomorphology_cave_and_mountain.h"

#include <math.h>

PraBbWldGeoState pra_bb_wld_geo_eval(double slope_deg, double cavern_vol_m3, double cavern_surf_m2) {
    PraBbWldGeoState out;
    double s_rad = (slope_deg < 1.0 ? 1.0 : (slope_deg > 85.0 ? 85.0 : slope_deg)) * (3.14159265358979323846 / 180.0);
    double talus_rad = PRA_BB_WLD_TALUS_DEG * (3.14159265358979323846 / 180.0);
    out.slope_stability_sf = tan(talus_rad) / tan(s_rad);
    double v = cavern_vol_m3 < 10.0 ? 10.0 : cavern_vol_m3;
    double s = cavern_surf_m2 < 10.0 ? 10.0 : cavern_surf_m2;
    out.cave_rt60_s = (0.161 * v) / (-s * log(1.0 - PRA_BB_WLD_CAVE_ALPHA));
    out.slope_stable = out.slope_stability_sf >= 1.15;
    return out;
}

bool pra_bb_wld_geo_verify_invariants(void) {
    PraBbWldGeoState p = pra_bb_wld_geo_eval(22.0, 1800.0, 900.0);
    return p.slope_stable && p.cave_rt60_s > 1.0;
}
