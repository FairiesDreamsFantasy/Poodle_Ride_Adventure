/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Audio & Sound Landing Acoustics AI (C11 Implementation)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/Audio_And_Sound_Landing_Acoustics_AI
 */

#include "landing_acoustics.h"

#include <math.h>
#include <string.h>

static const pra_ai_land_surface_spec_t PRA_LAND_SURFACES[PRA_AI_LAND_SURFACE_COUNT] = {
    { PRA_SURF_HARDWOOD_OAK,       2.90, 0.34, 0.56, 0.00, 3.8,  210.0, 0U },
    { PRA_SURF_HARDWOOD_CEDAR,     2.15, 0.31, 0.58, 0.00, 4.4,  185.0, 0U },
    { PRA_SURF_MARBLE_POLISHED,   15.20, 0.58, 0.22, 0.00, 1.4,  680.0, 0U },
    { PRA_SURF_TRAVERTINE_STONE,  11.80, 0.50, 0.44, 0.04, 1.6,  540.0, 0U },
    { PRA_SURF_CERAMIC_TILE,      12.40, 0.52, 0.38, 0.00, 1.8,  610.0, 0U },
    { PRA_SURF_PORCELAIN_GLAZED,  13.60, 0.55, 0.26, 0.00, 1.7,  660.0, 0U },
    { PRA_SURF_PLUSH_CARPET,       0.28, 0.08, 0.88, 0.05, 0.8,   95.0, 0U },
    { PRA_SURF_WOVEN_RUG,          0.42, 0.12, 0.82, 0.06, 1.0,  115.0, 0U },
    { PRA_SURF_CONCRETE_SMOOTH,    9.60, 0.48, 0.52, 0.02, 1.2,  460.0, 0U },
    { PRA_SURF_CONCRETE_BRUSHED,   9.20, 0.44, 0.72, 0.08, 1.2,  430.0, 1U },
    { PRA_SURF_SLATE_DRY,         11.10, 0.49, 0.48, 0.02, 1.5,  520.0, 1U },
    { PRA_SURF_SLATE_WET,         11.40, 0.46, 0.19, 0.12, 1.5,  560.0, 1U },
    { PRA_SURF_STEEL_DECK,        45.60, 0.62, 0.34, 0.00, 6.2,  740.0, 0U },
    { PRA_SURF_ELEVATOR_STEEL,    44.80, 0.60, 0.32, 0.00, 5.8,  710.0, 0U },
    { PRA_SURF_GLASS_SKY_RAMP,    14.50, 0.64, 0.24, 0.00, 4.9,  820.0, 0U },
    { PRA_SURF_LINOLEUM_KITCHEN,   1.85, 0.26, 0.42, 0.00, 1.6,  240.0, 0U },
    { PRA_SURF_SHORT_GRASS,        0.55, 0.14, 0.76, 0.18, 0.9,  125.0, 1U },
    { PRA_SURF_TALL_MEADOW_GRASS,  0.40, 0.10, 0.80, 0.34, 0.8,  110.0, 1U },
    { PRA_SURF_PACKED_DIRT,        1.45, 0.20, 0.68, 0.26, 1.1,  175.0, 1U },
    { PRA_SURF_LOOSE_SOIL,         0.72, 0.11, 0.64, 0.58, 0.9,  140.0, 1U },
    { PRA_SURF_FINE_GRAVEL,        1.90, 0.18, 0.54, 0.84, 1.1,  390.0, 1U },
    { PRA_SURF_COARSE_GRAVEL,      2.60, 0.22, 0.50, 0.96, 1.2,  440.0, 1U },
    { PRA_SURF_DRY_SAND,           0.62, 0.07, 0.58, 0.88, 0.7,  160.0, 1U },
    { PRA_SURF_WET_SAND,           1.65, 0.15, 0.62, 0.42, 0.9,  205.0, 1U },
    { PRA_SURF_COBBLESTONE,       10.40, 0.46, 0.60, 0.10, 1.4,  495.0, 1U },
    { PRA_SURF_BRICK_PAVER,        7.80, 0.41, 0.66, 0.08, 1.4,  420.0, 1U },
    { PRA_SURF_WOOD_PORCH_HOLLOW,  2.30, 0.33, 0.60, 0.04, 6.4,  155.0, 1U },
    { PRA_SURF_WOOD_BRIDGE_PLANK,  2.55, 0.35, 0.62, 0.05, 5.9,  170.0, 1U },
    { PRA_SURF_AUTUMN_LEAVES,      0.34, 0.09, 0.46, 0.92, 0.8,  290.0, 1U },
    { PRA_SURF_POWDER_SNOW,        0.22, 0.05, 0.36, 0.78, 0.6,  130.0, 1U },
    { PRA_SURF_ICE_SHEET,          3.50, 0.54, 0.09, 0.06, 2.6,  790.0, 1U },
    { PRA_SURF_GARDEN_MULCH,       0.48, 0.10, 0.70, 0.74, 0.9,  165.0, 1U }
};

static double pra_land_clamp(double v, double lo, double hi) {
    if (v < lo) {
        return lo;
    }
    if (v > hi) {
        return hi;
    }
    return v;
}

const pra_ai_land_surface_spec_t *pra_ai_land_get_surface(pra_ai_land_surface_id_t id) {
    uint32_t idx = (uint32_t)id;
    if (idx >= PRA_AI_LAND_SURFACE_COUNT) {
        return NULL;
    }
    return &PRA_LAND_SURFACES[idx];
}

double pra_ai_land_reflection_coeff(double z_paw_mrayl, double z_surface_mrayl) {
    double zp = (z_paw_mrayl > 0.05) ? z_paw_mrayl : 1.55;
    double zs = (z_surface_mrayl > 0.05) ? z_surface_mrayl : 0.05;
    double r = (zs - zp) / (zs + zp);
    return fabs(r);
}

int pra_ai_land_synthesize_profile(const pra_ai_land_input_t *in, pra_ai_land_profile_t *out) {
    if (in == NULL || out == NULL) {
        return -1;
    }
    memset(out, 0, sizeof(*out));

    /* Strict Babylonian isolation: Olga-Olivia & Priscilla never enter crafted landing synth */
    if (in->is_babylonian_character != 0U) {
        out->allowed = 0U;
        out->cancelled = 0U;
        return -2;
    }

    if (in->gameplay_paused_or_exiting != 0U) {
        out->allowed = 0U;
        out->cancelled = 1U;
        return 0;
    }

    const pra_ai_land_surface_spec_t *spec = pra_ai_land_get_surface(in->surface);
    if (spec == NULL) {
        return -3;
    }

    double v_vert = fabs(in->vertical_speed_fps);
    double v_horiz = fabs(in->horizontal_speed_fps);
    double mass_total = pra_land_clamp(in->poodle_mass_lb + in->rider_mass_lb, 25.0, 320.0);
    double mass_norm = sqrt(mass_total / 120.0);

    double impact_energy = pra_land_clamp((v_vert / 18.0) * mass_norm, 0.12, 1.35);
    double refl = pra_ai_land_reflection_coeff(1.55, spec->impedance_mrayl);
    double stiffness_scale = 0.65 + (0.55 * refl);

    out->allowed = 1U;
    out->cancelled = 0U;
    out->forelimb_gain = pra_land_clamp(impact_energy * PRA_AI_LAND_FORE_LOAD_SHARE * stiffness_scale * 1.30, 0.08, 1.00);
    out->hindlimb_gain = pra_land_clamp(impact_energy * PRA_AI_LAND_HIND_LOAD_SHARE * stiffness_scale * 1.30, 0.05, 0.85);

    /* Running jump compresses fore-to-hind cadence; standing jump extends it cleanly */
    double base_delay = (in->is_running_jump != 0U) ? 44.0 : 72.0;
    double speed_comp = pra_land_clamp(v_horiz * 1.15, 0.0, 28.0);
    out->hindlimb_delay_ms = pra_land_clamp(base_delay - speed_comp, 32.0, 95.0);

    /* Coulomb braking shear = mu * normal_impulse_proxy * horizontal_ratio */
    double horiz_norm = pra_land_clamp(v_horiz / 24.0, 0.0, 1.25);
    out->braking_shear_gain = pra_land_clamp(spec->friction_mu * horiz_norm * impact_energy * 0.72, 0.0, 0.90);

    /* Granular scatter burst count & energy */
    double scatter_raw = spec->granular_factor * (0.55 * impact_energy + 0.45 * horiz_norm);
    out->granular_scatter_gain = pra_land_clamp(scatter_raw, 0.0, 0.95);
    out->granular_burst_count = (scatter_raw > 0.08)
                                    ? (uint32_t)pra_land_clamp(round(2.0 + (scatter_raw * 9.0)), 2.0, 12.0)
                                    : 0U;

    /* Low-friction micro-skid triggers when mu < 0.30 and horizontal speed > 4 ft/s */
    if (spec->friction_mu < 0.30 && v_horiz > 4.0) {
        double slip_ratio = (0.30 - spec->friction_mu) / 0.30;
        out->micro_skid_gain = pra_land_clamp(slip_ratio * horiz_norm * 0.85, 0.05, 0.80);
        out->micro_skid_ms = pra_land_clamp(55.0 + (slip_ratio * v_horiz * 8.5), 55.0, 240.0);
    } else {
        out->micro_skid_gain = 0.0;
        out->micro_skid_ms = 0.0;
    }

    out->modal_center_hz = spec->modal_freq_hz * (0.94 + (0.12 * pra_land_clamp(impact_energy, 0.0, 1.0)));
    out->modal_q = spec->hollow_q;
    out->lowpass_cutoff_hz = pra_land_clamp(900.0 + (spec->impedance_mrayl * 240.0) + (spec->granular_factor * 2800.0),
                                            950.0, 11500.0);
    return 0;
}

void pra_ai_land_cancel_if_paused(pra_ai_land_profile_t *prof, uint8_t paused_or_exiting) {
    if (prof == NULL || paused_or_exiting == 0U) {
        return;
    }
    prof->cancelled = 1U;
    prof->forelimb_gain = 0.0;
    prof->hindlimb_gain = 0.0;
    prof->braking_shear_gain = 0.0;
    prof->granular_scatter_gain = 0.0;
    prof->granular_burst_count = 0U;
    prof->micro_skid_gain = 0.0;
    prof->micro_skid_ms = 0.0;
}
