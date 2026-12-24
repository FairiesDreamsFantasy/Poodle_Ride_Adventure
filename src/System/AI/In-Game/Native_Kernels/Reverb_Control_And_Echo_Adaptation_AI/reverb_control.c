/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Reverb Control & Dynamic Echo Adaptation AI (C11 Implementation)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/Reverb_Control_And_Echo_Adaptation_AI
 */

#include "reverb_control.h"

#include <math.h>
#include <string.h>

static double pra_rev_clamp(double v, double lo, double hi) {
    if (v < lo) {
        return lo;
    }
    if (v > hi) {
        return hi;
    }
    return v;
}

double pra_ai_reverb_air_attenuation_m(double humidity_pct) {
    double rh = pra_rev_clamp(humidity_pct, 10.0, 95.0);
    /* Approximate 2 kHz ISO-9613 air absorption coefficient (Np/m) */
    double dry_excess = (100.0 - rh) / 90.0;
    return 0.0012 + (0.0048 * dry_excess * dry_excess);
}

int pra_ai_reverb_is_dry_bypass(const pra_ai_reverb_geometry_t *geom) {
    if (geom == NULL) {
        return 1;
    }
    if (geom->zone_class == PRA_REV_ZONE_PORCH_OPEN ||
        geom->zone_class == PRA_REV_ZONE_ARCHWAY_PORTAL ||
        geom->zone_class == PRA_REV_ZONE_OUTDOOR_GARDEN ||
        geom->zone_class == PRA_REV_ZONE_MEDITATION_HALL) {
        return 1;
    }
    if (geom->open_aperture_ratio >= 0.42) {
        return 1;
    }
    return 0;
}

int pra_ai_reverb_solve_cavity(const pra_ai_reverb_geometry_t *geom, pra_ai_reverb_solution_t *out_sol) {
    if (geom == NULL || out_sol == NULL) {
        return -1;
    }
    memset(out_sol, 0, sizeof(*out_sol));

    double lx = pra_rev_clamp(geom->length_ft, 6.0, 2000.0) * PRA_AI_REVERB_FT_TO_M;
    double ly = pra_rev_clamp(geom->width_ft,  6.0, 2000.0) * PRA_AI_REVERB_FT_TO_M;
    double lz = pra_rev_clamp(geom->height_ft, 7.0,  240.0) * PRA_AI_REVERB_FT_TO_M;

    double vol = lx * ly * lz;
    double area_floor = lx * ly;
    double area_ceil = area_floor;
    double area_walls = 2.0 * (lx + ly) * lz;
    double total_area = area_floor + area_ceil + area_walls;

    double a_floor = pra_rev_clamp(geom->floor_alpha, 0.01, 0.98);
    double a_wall = pra_rev_clamp(geom->wall_alpha, 0.01, 0.98);
    double a_ceil = pra_rev_clamp(geom->ceiling_alpha, 0.01, 0.98);
    double open_r = pra_rev_clamp(geom->open_aperture_ratio, 0.0, 0.95);

    double closed_alpha = ((area_floor * a_floor) + (area_walls * a_wall) + (area_ceil * a_ceil)) / total_area;
    double eff_alpha = pra_rev_clamp(((1.0 - open_r) * closed_alpha) + (open_r * 0.99), 0.02, 0.985);

    out_sol->volume_m3 = vol;
    out_sol->surface_area_m2 = total_area;
    out_sol->mean_alpha = eff_alpha;

    if (pra_ai_reverb_is_dry_bypass(geom)) {
        out_sol->dry_bypass = 1U;
        out_sol->rt60_sec = 0.0;
        out_sol->predelay_ms = 0.0;
        out_sol->wet_gain = 0.0;
        out_sol->damping_hz = 12000.0;
        out_sol->schroeder_hz = 0.0;
        out_sol->critical_dist_m = 1e6;
        return 0;
    }

    double m_air = pra_ai_reverb_air_attenuation_m(geom->humidity_pct);
    double denom = (-total_area * log(1.0 - eff_alpha)) + (4.0 * m_air * vol);
    double rt60 = (denom > 1e-6) ? ((PRA_AI_REVERB_EYRING_CONST * vol) / denom) : 0.25;
    rt60 = pra_rev_clamp(rt60, 0.12, 4.80);

    /* Mean free path l_bar = 4V / S */
    double mean_free_path = (4.0 * vol) / total_area;
    double predelay_ms = pra_rev_clamp((mean_free_path / PRA_AI_REVERB_SPEED_OF_SOUND_MS) * 1000.0, 4.0, 68.0);
    double wet = pra_rev_clamp((1.0 - eff_alpha) * (0.14 + (0.16 * log1p(rt60))), 0.04, 0.52);
    double damping_hz = pra_rev_clamp(8800.0 - (eff_alpha * 5400.0) - (m_air * 320000.0), 1800.0, 9200.0);

    out_sol->dry_bypass = 0U;
    out_sol->rt60_sec = rt60;
    out_sol->predelay_ms = predelay_ms;
    out_sol->wet_gain = wet;
    out_sol->damping_hz = damping_hz;
    out_sol->schroeder_hz = 2000.0 * sqrt(rt60 / vol);
    out_sol->critical_dist_m = 0.057 * sqrt(vol / rt60);
    return 0;
}

int pra_ai_reverb_compute_bark_echo(pra_ai_reverb_poodle_echo_t poodle,
                                    const pra_ai_reverb_solution_t *sol,
                                    pra_ai_reverb_echo_plan_t *out_echo) {
    if (sol == NULL || out_echo == NULL) {
        return -1;
    }
    memset(out_echo, 0, sizeof(*out_echo));

    /* Preserve exact native acoustic delay timings per crafted poodle */
    if (poodle == PRA_REV_POODLE_ANNINNE_AMELIA) {
        out_echo->primary_delay_ms = 120.0;
        out_echo->secondary_delay_ms = 250.0;
    } else {
        out_echo->primary_delay_ms = 150.0;
        out_echo->secondary_delay_ms = 300.0;
    }

    if (sol->dry_bypass != 0U || sol->rt60_sec < 0.20) {
        out_echo->echo_active = 0U;
        out_echo->primary_gain = 0.0;
        out_echo->secondary_gain = 0.0;
        out_echo->feedback_limit = 0.0;
        return 0;
    }

    double scale = pra_rev_clamp((sol->rt60_sec - 0.15) / 2.20, 0.10, 1.00);
    out_echo->echo_active = 1U;
    out_echo->primary_gain = pra_rev_clamp(0.32 * scale, 0.04, 0.36);
    out_echo->secondary_gain = pra_rev_clamp(0.16 * scale, 0.02, 0.20);
    out_echo->feedback_limit = pra_rev_clamp(0.28 * scale, 0.05, 0.34);
    return 0;
}
