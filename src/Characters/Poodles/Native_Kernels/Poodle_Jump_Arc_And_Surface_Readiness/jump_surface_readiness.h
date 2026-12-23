/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_JUMP_SURFACE_READINESS_H
#define PRA_PDL_JUMP_SURFACE_READINESS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_JUMP_GRAVITY_MPS2        9.80665
#define PRA_PDL_JUMP_FORELIMB_SHARE      0.62
#define PRA_PDL_JUMP_HINDLIMB_SHARE      0.38
#define PRA_PDL_JUMP_V_REF_MPS           8.60
#define PRA_PDL_JUMP_SURFACE_COUNT       32u

typedef enum PraPdlJumpKind {
    PRA_PDL_JUMP_STANDING = 0,
    PRA_PDL_JUMP_STANDARD_FORWARD = 1,
    PRA_PDL_JUMP_RUNNING = 2
} PraPdlJumpKind;

typedef enum PraPdlSurfaceId {
    PRA_PDL_SURF_FOYER_MARBLE = 0,
    PRA_PDL_SURF_PORCELAIN = 1,
    PRA_PDL_SURF_OAK_HARDWOOD = 2,
    PRA_PDL_SURF_PINE_PLANK = 3,
    PRA_PDL_SURF_SLATE_STONE = 4,
    PRA_PDL_SURF_GRANITE = 5,
    PRA_PDL_SURF_BRICK_COURTYARD = 6,
    PRA_PDL_SURF_GRASS_MEADOW = 7,
    PRA_PDL_SURF_GARDEN_MULCH = 8,
    PRA_PDL_SURF_PACKED_DIRT = 9,
    PRA_PDL_SURF_LOOSE_GRAVEL = 10,
    PRA_PDL_SURF_SAND = 11,
    PRA_PDL_SURF_SNOW_PACK = 12,
    PRA_PDL_SURF_ICE_SHEET = 13,
    PRA_PDL_SURF_MUD = 14,
    PRA_PDL_SURF_CARPET_LOW = 15,
    PRA_PDL_SURF_CARPET_PLUSH = 16,
    PRA_PDL_SURF_RUBBER_MAT = 17,
    PRA_PDL_SURF_STEEL_ELEVATOR = 18,
    PRA_PDL_SURF_TARCIST_SKY_RAMP = 19,
    PRA_PDL_SURF_CONCRETE = 20,
    PRA_PDL_SURF_COBBLESTONE = 21,
    PRA_PDL_SURF_MOSSY_STONE = 22,
    PRA_PDL_SURF_TERRACOTTA_TILE = 23,
    PRA_PDL_SURF_CORK_FLOOR = 24,
    PRA_PDL_SURF_BAMBOO = 25,
    PRA_PDL_SURF_ASPHALT = 26,
    PRA_PDL_SURF_PEBBLES = 27,
    PRA_PDL_SURF_WET_LEAVES = 28,
    PRA_PDL_SURF_SHALLOW_WATER = 29,
    PRA_PDL_SURF_WOODEN_DOCK = 30,
    PRA_PDL_SURF_VELOUR_CUSHION = 31
} PraPdlSurfaceId;

typedef struct PraPdlSurfaceMaterial {
    PraPdlSurfaceId id;
    double impedance_rayl_1e6;
    double restitution;
    double friction_mu;
    double modal_damping;
    bool indoor;
    bool granular;
    bool slick;
} PraPdlSurfaceMaterial;

typedef struct PraPdlJumpLaunchSpec {
    PraPdlJumpKind kind;
    double vx0_mps;
    double vy0_mps;
    double apex_height_m;
    double flight_time_s;
    double horizontal_range_m;
} PraPdlJumpLaunchSpec;

typedef struct PraPdlLandingPhysics {
    PraPdlSurfaceId surface;
    double touchdown_vy_mps;
    double touchdown_vx_mps;
    double forelimb_energy_j;
    double hindlimb_energy_j;
    double hindlimb_delay_s;
    double hertzian_peak_n;
    double braking_shear_n;
    bool micro_skid_risk;
    bool granular_scatter_active;
} PraPdlLandingPhysics;

PraPdlSurfaceMaterial pra_pdl_jump_get_surface(PraPdlSurfaceId id);
PraPdlJumpLaunchSpec pra_pdl_jump_compute_launch(
    PraPdlJumpKind kind,
    bool is_crafted_poodle,
    double gait_period_ms
);
PraPdlLandingPhysics pra_pdl_jump_compute_landing(
    const PraPdlJumpLaunchSpec *launch,
    PraPdlSurfaceId surface_id,
    double mass_kg,
    double gait_period_ms,
    bool pause_or_exit_guard
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_JUMP_SURFACE_READINESS_H */
