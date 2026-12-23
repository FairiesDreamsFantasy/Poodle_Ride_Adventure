/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "jump_surface_readiness.h"

#include <math.h>

static const PraPdlSurfaceMaterial kSurfaceRegistry[PRA_PDL_JUMP_SURFACE_COUNT] = {
    {PRA_PDL_SURF_FOYER_MARBLE,     10.50, 0.42, 0.34, 0.08, true,  false, true},
    {PRA_PDL_SURF_PORCELAIN,         9.80, 0.40, 0.38, 0.09, true,  false, true},
    {PRA_PDL_SURF_OAK_HARDWOOD,      2.90, 0.32, 0.62, 0.22, true,  false, false},
    {PRA_PDL_SURF_PINE_PLANK,        2.20, 0.28, 0.64, 0.26, true,  false, false},
    {PRA_PDL_SURF_SLATE_STONE,      11.20, 0.44, 0.56, 0.07, true,  false, false},
    {PRA_PDL_SURF_GRANITE,          13.80, 0.46, 0.58, 0.06, false, false, false},
    {PRA_PDL_SURF_BRICK_COURTYARD,   7.40, 0.35, 0.72, 0.14, false, false, false},
    {PRA_PDL_SURF_GRASS_MEADOW,      0.65, 0.12, 0.78, 0.64, false, false, false},
    {PRA_PDL_SURF_GARDEN_MULCH,      0.42, 0.06, 0.74, 0.78, false, true,  false},
    {PRA_PDL_SURF_PACKED_DIRT,       1.85, 0.16, 0.75, 0.48, false, true,  false},
    {PRA_PDL_SURF_LOOSE_GRAVEL,      1.35, 0.10, 0.66, 0.68, false, true,  false},
    {PRA_PDL_SURF_SAND,              0.92, 0.05, 0.62, 0.82, false, true,  false},
    {PRA_PDL_SURF_SNOW_PACK,         0.58, 0.07, 0.44, 0.76, false, true,  false},
    {PRA_PDL_SURF_ICE_SHEET,         3.10, 0.48, 0.09, 0.05, false, false, true},
    {PRA_PDL_SURF_MUD,               0.75, 0.04, 0.38, 0.86, false, true,  false},
    {PRA_PDL_SURF_CARPET_LOW,        0.85, 0.14, 0.84, 0.58, true,  false, false},
    {PRA_PDL_SURF_CARPET_PLUSH,      0.48, 0.09, 0.88, 0.74, true,  false, false},
    {PRA_PDL_SURF_RUBBER_MAT,        1.45, 0.36, 0.92, 0.44, true,  false, false},
    {PRA_PDL_SURF_STEEL_ELEVATOR,   45.00, 0.52, 0.48, 0.04, true,  false, false},
    {PRA_PDL_SURF_TARCIST_SKY_RAMP, 18.40, 0.39, 0.68, 0.11, true,  false, false},
    {PRA_PDL_SURF_CONCRETE,          8.10, 0.38, 0.76, 0.10, false, false, false},
    {PRA_PDL_SURF_COBBLESTONE,       9.10, 0.36, 0.70, 0.12, false, false, false},
    {PRA_PDL_SURF_MOSSY_STONE,       4.60, 0.24, 0.46, 0.32, false, false, false},
    {PRA_PDL_SURF_TERRACOTTA_TILE,   6.90, 0.34, 0.54, 0.15, true,  false, false},
    {PRA_PDL_SURF_CORK_FLOOR,        0.72, 0.22, 0.79, 0.54, true,  false, false},
    {PRA_PDL_SURF_BAMBOO,            3.15, 0.33, 0.58, 0.20, true,  false, false},
    {PRA_PDL_SURF_ASPHALT,           7.80, 0.37, 0.80, 0.12, false, false, false},
    {PRA_PDL_SURF_PEBBLES,           2.10, 0.15, 0.60, 0.56, false, true,  false},
    {PRA_PDL_SURF_WET_LEAVES,        0.52, 0.08, 0.28, 0.68, false, false, true},
    {PRA_PDL_SURF_SHALLOW_WATER,     1.48, 0.02, 0.24, 0.90, false, false, true},
    {PRA_PDL_SURF_WOODEN_DOCK,       2.55, 0.30, 0.65, 0.25, false, false, false},
    {PRA_PDL_SURF_VELOUR_CUSHION,    0.36, 0.11, 0.85, 0.80, true,  false, false}
};

PraPdlSurfaceMaterial pra_pdl_jump_get_surface(PraPdlSurfaceId id) {
    uint32_t idx = (uint32_t)id;
    if (idx >= PRA_PDL_JUMP_SURFACE_COUNT) idx = 0u;
    return kSurfaceRegistry[idx];
}

PraPdlJumpLaunchSpec pra_pdl_jump_compute_launch(
    PraPdlJumpKind kind,
    bool is_crafted_poodle,
    double gait_period_ms
) {
    PraPdlJumpLaunchSpec spec;
    spec.kind = kind;
    spec.vx0_mps = 0.0;
    spec.vy0_mps = 0.0;
    spec.apex_height_m = 0.0;
    spec.flight_time_s = 0.0;
    spec.horizontal_range_m = 0.0;

    /* Babylonian characters must NEVER enter the crafted/standardized jump synthesizer */
    if (!is_crafted_poodle) return spec;

    double speed_boost = (gait_period_ms > 100.0 && gait_period_ms <= 310.0) ? 1.08 : 1.0;
    switch (kind) {
        case PRA_PDL_JUMP_STANDING:
            spec.vx0_mps = 0.0;
            spec.vy0_mps = 4.35 * speed_boost;
            break;
        case PRA_PDL_JUMP_STANDARD_FORWARD:
            spec.vx0_mps = 4.20 * speed_boost;
            spec.vy0_mps = 4.80 * speed_boost;
            break;
        case PRA_PDL_JUMP_RUNNING:
        default:
            spec.vx0_mps = PRA_PDL_JUMP_V_REF_MPS * speed_boost;
            spec.vy0_mps = 5.60 * speed_boost;
            break;
    }

    spec.apex_height_m = (spec.vy0_mps * spec.vy0_mps) / (2.0 * PRA_PDL_JUMP_GRAVITY_MPS2);
    spec.flight_time_s = (2.0 * spec.vy0_mps) / PRA_PDL_JUMP_GRAVITY_MPS2;
    spec.horizontal_range_m = spec.vx0_mps * spec.flight_time_s;
    return spec;
}

PraPdlLandingPhysics pra_pdl_jump_compute_landing(
    const PraPdlJumpLaunchSpec *launch,
    PraPdlSurfaceId surface_id,
    double mass_kg,
    double gait_period_ms,
    bool pause_or_exit_guard
) {
    PraPdlLandingPhysics out;
    out.surface = surface_id;
    out.touchdown_vy_mps = 0.0;
    out.touchdown_vx_mps = 0.0;
    out.forelimb_energy_j = 0.0;
    out.hindlimb_energy_j = 0.0;
    out.hindlimb_delay_s = 0.0;
    out.hertzian_peak_n = 0.0;
    out.braking_shear_n = 0.0;
    out.micro_skid_risk = false;
    out.granular_scatter_active = false;

    if (!launch || pause_or_exit_guard || launch->vy0_mps <= 0.0) return out;
    PraPdlSurfaceMaterial mat = pra_pdl_jump_get_surface(surface_id);
    double m = (mass_kg > 2.0) ? mass_kg : 14.5;
    double tg_sec = (gait_period_ms > 100.0) ? (gait_period_ms * 0.001) : 0.400;

    out.touchdown_vy_mps = launch->vy0_mps;
    out.touchdown_vx_mps = launch->vx0_mps;
    double total_ke = 0.5 * m * (out.touchdown_vy_mps * out.touchdown_vy_mps);
    out.forelimb_energy_j = PRA_PDL_JUMP_FORELIMB_SHARE * total_ke;
    out.hindlimb_energy_j = PRA_PDL_JUMP_HINDLIMB_SHARE * total_ke;

    out.hindlimb_delay_s = tg_sec * (0.115 + 0.085 * (out.touchdown_vx_mps / PRA_PDL_JUMP_V_REF_MPS));
    double stiffness_scale = (0.4 + 0.12 * mat.impedance_rayl_1e6) * (1.0 - 0.55 * mat.modal_damping);
    out.hertzian_peak_n = m * PRA_PDL_JUMP_GRAVITY_MPS2 + sqrt(fmax(0.0, total_ke * 650.0 * stiffness_scale));
    out.braking_shear_n = mat.friction_mu * out.hertzian_peak_n * fmin(1.0, out.touchdown_vx_mps / PRA_PDL_JUMP_V_REF_MPS);
    out.micro_skid_risk = mat.slick && (out.touchdown_vx_mps > 2.5);
    out.granular_scatter_active = mat.granular;
    return out;
}
