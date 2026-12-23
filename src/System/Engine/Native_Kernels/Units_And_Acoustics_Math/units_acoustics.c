/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Exact SI/Imperial Units & Room Cavity Acoustics Math Kernel (C11)
 */
#include "units_acoustics.h"
#include <math.h>
#include <string.h>

static double safe_d(double v) { return isfinite(v) ? v : 0.0; }
static double clamp_d(double v, double lo, double hi) { return v < lo ? lo : (v > hi ? hi : v); }

double pra_ft_to_m(double ft) { return safe_d(ft) * PRA_EXACT_FT_TO_M; }
double pra_m_to_ft(double m) { return safe_d(m) / PRA_EXACT_FT_TO_M; }
double pra_ft2_to_m2(double ft2) { return safe_d(ft2) * (PRA_EXACT_FT_TO_M * PRA_EXACT_FT_TO_M); }
double pra_ft3_to_m3(double ft3) { return safe_d(ft3) * (PRA_EXACT_FT_TO_M * PRA_EXACT_FT_TO_M * PRA_EXACT_FT_TO_M); }
double pra_fps_to_mps(double fps) { return safe_d(fps) * PRA_EXACT_FT_TO_M; }
double pra_fps_to_mph(double fps) { return safe_d(fps) * (3600.0 / 5280.0); }
double pra_lb_to_kg(double lb) { return safe_d(lb) * PRA_EXACT_LB_TO_KG; }
double pra_kg_to_lb(double kg) { return safe_d(kg) / PRA_EXACT_LB_TO_KG; }
double pra_f_to_c(double temp_f) { return (safe_d(temp_f) - 32.0) * (5.0 / 9.0); }
double pra_c_to_f(double temp_c) { return safe_d(temp_c) * (9.0 / 5.0) + 32.0; }
double pra_c_to_k(double temp_c) { return safe_d(temp_c) + PRA_KELVIN_OFFSET; }

double pra_speed_of_sound_mps(double temp_c, double rel_humidity_0_to_1) {
    double tc = clamp_d(safe_d(temp_c), -40.0, 60.0);
    double rh = clamp_d(safe_d(rel_humidity_0_to_1), 0.0, 1.0);
    double c_dry = 331.3 * sqrt(1.0 + tc / PRA_KELVIN_OFFSET);
    /* Magnus saturation vapor pressure (Pa) for mild humidity correction */
    double p_sat = 610.94 * exp((17.625 * tc) / (tc + 243.04));
    double mole_frac = (rh * p_sat) / PRA_STD_ATM_PA;
    return c_dry * (1.0 + 0.16 * mole_frac);
}

double pra_air_density_kg_m3(double temp_c, double pressure_pa) {
    double tk = clamp_d(pra_c_to_k(temp_c), 200.0, 350.0);
    double p = (isfinite(pressure_pa) && pressure_pa > 10000.0) ? pressure_pa : PRA_STD_ATM_PA;
    return p / (287.058 * tk);
}

double pra_hz_to_midi(double hz) {
    if (!isfinite(hz) || hz <= 0.0) return 0.0;
    return 69.0 + 12.0 * log2(hz / 440.0);
}

double pra_midi_to_hz(double midi) {
    return 440.0 * pow(2.0, (clamp_d(safe_d(midi), 0.0, 140.0) - 69.0) / 12.0);
}

double pra_ratio_to_cents(double ratio) {
    if (!isfinite(ratio) || ratio <= 0.0) return 0.0;
    return 1200.0 * log2(ratio);
}

double pra_normalize_degrees_360(double deg) {
    double d = fmod(safe_d(deg), 360.0);
    if (d < 0.0) d += 360.0;
    return d;
}

double pra_shortest_angle_delta_deg(double from_deg, double to_deg) {
    double diff = fmod(safe_d(to_deg) - safe_d(from_deg) + 540.0, 360.0) - 180.0;
    return (diff < -180.0) ? (diff + 360.0) : diff;
}

int32_t pra_bearing_to_8way_index(double degrees_cw_from_north) {
    /* 0=N, 1=NE, 2=E, 3=SE, 4=S, 5=SW, 6=W, 7=NW (45-deg sectors) */
    double norm = pra_normalize_degrees_360(degrees_cw_from_north);
    return (int32_t)floor((norm + 22.5) / 45.0) & 7;
}

int pra_compute_room_geometry(double length_ft, double width_ft, double height_ft,
                              double temp_c, double rt60_sec, pra_room_geometry_t *out_geom) {
    if (!out_geom) return -1;
    memset(out_geom, 0, sizeof(*out_geom));
    double lf = clamp_d(safe_d(length_ft), 1.0, 5000.0);
    double wf = clamp_d(safe_d(width_ft), 1.0, 5000.0);
    double hf = clamp_d(safe_d(height_ft), 1.0, 500.0);
    double lm = pra_ft_to_m(lf), wm = pra_ft_to_m(wf), hm = pra_ft_to_m(hf);

    double vol = lm * wm * hm;
    double area = 2.0 * (lm * wm + lm * hm + wm * hm);
    double c = pra_speed_of_sound_mps(temp_c, 0.45);
    double rt = clamp_d(safe_d(rt60_sec), 0.05, 15.0);

    out_geom->length_ft = lf;
    out_geom->width_ft = wf;
    out_geom->height_ft = hf;
    out_geom->volume_m3 = vol;
    out_geom->surface_area_m2 = area;
    out_geom->mean_free_path_m = (4.0 * vol) / area;
    out_geom->axial_mode_x_hz = c / (2.0 * lm);
    out_geom->axial_mode_y_hz = c / (2.0 * wm);
    out_geom->axial_mode_z_hz = c / (2.0 * hm);
    out_geom->schroeder_freq_hz = 2000.0 * sqrt(rt / vol);
    return 0;
}
