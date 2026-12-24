/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Audio & Sound Landing Acoustics AI (C11 Header)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/Audio_And_Sound_Landing_Acoustics_AI
 */

#ifndef PRA_AI_LAND_H
#define PRA_AI_LAND_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_LAND_SURFACE_COUNT     32U
#define PRA_AI_LAND_FORE_LOAD_SHARE   0.62
#define PRA_AI_LAND_HIND_LOAD_SHARE   0.38
#define PRA_AI_LAND_GRAVITY_FPS2      32.174

typedef enum pra_ai_land_surface_id {
    PRA_SURF_HARDWOOD_OAK        = 0,
    PRA_SURF_HARDWOOD_CEDAR      = 1,
    PRA_SURF_MARBLE_POLISHED     = 2,
    PRA_SURF_TRAVERTINE_STONE    = 3,
    PRA_SURF_CERAMIC_TILE        = 4,
    PRA_SURF_PORCELAIN_GLAZED    = 5,
    PRA_SURF_PLUSH_CARPET        = 6,
    PRA_SURF_WOVEN_RUG           = 7,
    PRA_SURF_CONCRETE_SMOOTH     = 8,
    PRA_SURF_CONCRETE_BRUSHED    = 9,
    PRA_SURF_SLATE_DRY           = 10,
    PRA_SURF_SLATE_WET           = 11,
    PRA_SURF_STEEL_DECK          = 12,
    PRA_SURF_ELEVATOR_STEEL      = 13,
    PRA_SURF_GLASS_SKY_RAMP      = 14,
    PRA_SURF_LINOLEUM_KITCHEN    = 15,
    PRA_SURF_SHORT_GRASS         = 16,
    PRA_SURF_TALL_MEADOW_GRASS   = 17,
    PRA_SURF_PACKED_DIRT         = 18,
    PRA_SURF_LOOSE_SOIL          = 19,
    PRA_SURF_FINE_GRAVEL         = 20,
    PRA_SURF_COARSE_GRAVEL       = 21,
    PRA_SURF_DRY_SAND            = 22,
    PRA_SURF_WET_SAND            = 23,
    PRA_SURF_COBBLESTONE         = 24,
    PRA_SURF_BRICK_PAVER         = 25,
    PRA_SURF_WOOD_PORCH_HOLLOW   = 26,
    PRA_SURF_WOOD_BRIDGE_PLANK   = 27,
    PRA_SURF_AUTUMN_LEAVES       = 28,
    PRA_SURF_POWDER_SNOW         = 29,
    PRA_SURF_ICE_SHEET           = 30,
    PRA_SURF_GARDEN_MULCH        = 31
} pra_ai_land_surface_id_t;

typedef struct pra_ai_land_surface_spec {
    pra_ai_land_surface_id_t id;
    double impedance_mrayl;
    double restitution;
    double friction_mu;
    double granular_factor;
    double hollow_q;
    double modal_freq_hz;
    uint8_t is_outdoor;
} pra_ai_land_surface_spec_t;

typedef struct pra_ai_land_input {
    pra_ai_land_surface_id_t surface;
    double vertical_speed_fps;
    double horizontal_speed_fps;
    double poodle_mass_lb;
    double rider_mass_lb;
    uint8_t is_running_jump;
    uint8_t is_babylonian_character;
    uint8_t gameplay_paused_or_exiting;
} pra_ai_land_input_t;

typedef struct pra_ai_land_profile {
    uint8_t allowed;
    uint8_t cancelled;
    double  forelimb_gain;
    double  hindlimb_gain;
    double  hindlimb_delay_ms;
    double  braking_shear_gain;
    double  granular_scatter_gain;
    uint32_t granular_burst_count;
    double  micro_skid_gain;
    double  micro_skid_ms;
    double  modal_center_hz;
    double  modal_q;
    double  lowpass_cutoff_hz;
} pra_ai_land_profile_t;

const pra_ai_land_surface_spec_t *pra_ai_land_get_surface(pra_ai_land_surface_id_t id);
double pra_ai_land_reflection_coeff(double z_paw_mrayl, double z_surface_mrayl);
int    pra_ai_land_synthesize_profile(const pra_ai_land_input_t *in, pra_ai_land_profile_t *out);
void   pra_ai_land_cancel_if_paused(pra_ai_land_profile_t *prof, uint8_t paused_or_exiting);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_LAND_H */
