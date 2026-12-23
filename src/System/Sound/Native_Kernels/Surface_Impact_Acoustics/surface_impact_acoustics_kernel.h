/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Surface Impact Acoustics Kernel (C11 Header)
 *
 * First-principles SI contact mechanics, acoustic impedance transmission,
 * multi-mode modal body synthesis, two-phase quadruped touchdown physics,
 * Coulomb micro-skid shear, and granular scatter across 32 indoor/outdoor
 * architectural and natural substrates.
 */

#ifndef PRA_SURFACE_IMPACT_ACOUSTICS_KERNEL_H
#define PRA_SURFACE_IMPACT_ACOUSTICS_KERNEL_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SIA_SURFACE_COUNT         32u
#define PRA_SIA_MODAL_COUNT            4u
#define PRA_SIA_MAX_GRAIN_EVENTS      24u
#define PRA_SIA_HOOF_IMPEDANCE_SI   3.28e6 /* Keratin/paw pad composite Z (Pa*s/m) */
#define PRA_SIA_GRAVITY_SI          9.80665
#define PRA_SIA_FORELIMB_SHARE      0.62
#define PRA_SIA_HINDLIMB_SHARE      0.38

typedef enum pra_sia_surface_id {
    PRA_SURF_MARBLE = 0,
    PRA_SURF_HARDWOOD = 1,
    PRA_SURF_CERAMIC_TILE = 2,
    PRA_SURF_LINOLEUM = 3,
    PRA_SURF_CARPET = 4,
    PRA_SURF_TERRAZZO = 5,
    PRA_SURF_SLATE = 6,
    PRA_SURF_CONCRETE = 7,
    PRA_SURF_BRICK = 8,
    PRA_SURF_GLASS = 9,
    PRA_SURF_METAL_GRATE = 10,
    PRA_SURF_STEEL_DECK = 11,
    PRA_SURF_RUBBER_MAT = 12,
    PRA_SURF_CORK = 13,
    PRA_SURF_BAMBOO = 14,
    PRA_SURF_TATAMI = 15,
    PRA_SURF_GRASS = 16,
    PRA_SURF_GRAVEL = 17,
    PRA_SURF_SAND = 18,
    PRA_SURF_DIRT = 19,
    PRA_SURF_MULCH = 20,
    PRA_SURF_SOIL = 21,
    PRA_SURF_SNOW = 22,
    PRA_SURF_ICE = 23,
    PRA_SURF_COBBLESTONE = 24,
    PRA_SURF_ASPHALT = 25,
    PRA_SURF_WOOD_DECK = 26,
    PRA_SURF_STONE_PAVER = 27,
    PRA_SURF_MUD = 28,
    PRA_SURF_MOSS = 29,
    PRA_SURF_WET_STONE = 30,
    PRA_SURF_SHALLOW_WATER = 31
} pra_sia_surface_id_t;

typedef enum pra_sia_character_class {
    PRA_CHAR_CLASS_CRAFTED_STANDARD_A  = 0, /* Abigay, Anninne-Amelia */
    PRA_CHAR_CLASS_CRAFTED_STANDARD_AA = 1, /* Dymond, Abigail */
    PRA_CHAR_CLASS_CLASSIC_WHITE       = 2, /* Classic_A / Classic_AA */
    PRA_CHAR_CLASS_BABYLONIAN_ISOLATED = 3  /* Olga-Olivia, Priscilla: STRICTLY ISOLATED */
} pra_sia_character_class_t;

typedef enum pra_sia_surface_flags {
    PRA_SURF_FLAG_INDOOR       = 1u << 0,
    PRA_SURF_FLAG_OUTDOOR      = 1u << 1,
    PRA_SURF_FLAG_GRANULAR     = 1u << 2,
    PRA_SURF_FLAG_LOW_FRICTION = 1u << 3,
    PRA_SURF_FLAG_HOLLOW_BODY  = 1u << 4,
    PRA_SURF_FLAG_FLUID_COUPLED = 1u << 5,
    PRA_SURF_FLAG_METALLIC     = 1u << 6
} pra_sia_surface_flags_t;

typedef struct pra_sia_material_props {
    pra_sia_surface_id_t id;
    const char *name;
    double density_kg_m3;          /* Bulk density rho (kg/m^3) */
    double youngs_modulus_pa;      /* Elastic modulus E (Pa) */
    double poisson_ratio;          /* Dimensionless nu */
    double loss_factor_eta;        /* Hysteretic internal damping eta */
    double absorption_1khz;        /* Acoustic surface absorption alpha @ 1 kHz */
    double friction_kinetic_mu;    /* Kinetic friction coefficient mu_k */
    double grain_diameter_m;       /* Mean granular particle diameter (0 if monolithic) */
    double plate_thickness_m;      /* Effective resonant slab thickness (m) */
    double fundamental_hz;         /* Primary structural resonance f0 (Hz) */
    double modal_ratios[PRA_SIA_MODAL_COUNT];
    uint32_t flags;
} pra_sia_material_props_t;

typedef struct pra_sia_modal_voice {
    double freq_hz;
    double decay_s;
    double gain;
    double q_factor;
} pra_sia_modal_voice_t;

typedef struct pra_sia_grain_burst {
    double delay_s;
    double center_freq_hz;
    double bandwidth_hz;
    double amplitude;
    double duration_s;
} pra_sia_grain_burst_t;

typedef struct pra_sia_impact_event {
    pra_sia_surface_id_t surface_id;
    pra_sia_character_class_t character_class;
    double rider_poodle_mass_kg;
    double vertical_speed_mps;
    double horizontal_speed_mps;
    double paw_radius_m;
    double wetness_0_to_1;
    uint32_t deterministic_seed;
} pra_sia_impact_event_t;

typedef struct pra_sia_limb_phase {
    double onset_delay_s;
    double peak_force_n;
    double hertz_contact_s;
    double energy_joules;
    double transient_gain;
    double transient_cutoff_hz;
    pra_sia_modal_voice_t modes[PRA_SIA_MODAL_COUNT];
} pra_sia_limb_phase_t;

typedef struct pra_sia_skid_profile {
    uint8_t active;
    double duration_s;
    double slip_distance_m;
    double shear_force_n;
    double bandpass_center_hz;
    double bandpass_q;
    double gain;
} pra_sia_skid_profile_t;

typedef struct pra_sia_landing_plan {
    uint8_t valid;
    uint8_t babylonian_blocked;
    pra_sia_surface_id_t surface_id;
    double longitudinal_wave_speed_mps;
    double acoustic_impedance_rayl;
    double energy_transmission_coeff;
    double combined_effective_modulus_pa;
    pra_sia_limb_phase_t forelimb;
    pra_sia_limb_phase_t hindlimb;
    pra_sia_skid_profile_t skid;
    uint32_t grain_count;
    pra_sia_grain_burst_t grains[PRA_SIA_MAX_GRAIN_EVENTS];
} pra_sia_landing_plan_t;

typedef struct pra_sia_modal_resonator {
    double a1;
    double a2;
    double b0;
    double y1;
    double y2;
} pra_sia_modal_resonator_t;

typedef struct pra_sia_synth_state {
    double sample_rate_hz;
    uint32_t rng_state;
    pra_sia_modal_resonator_t fore_modes[PRA_SIA_MODAL_COUNT];
    pra_sia_modal_resonator_t hind_modes[PRA_SIA_MODAL_COUNT];
} pra_sia_synth_state_t;

/* Table lookup and SI acoustics utilities */
const pra_sia_material_props_t *pra_sia_get_material(pra_sia_surface_id_t id);
double pra_sia_longitudinal_speed(const pra_sia_material_props_t *mat);
double pra_sia_acoustic_impedance(const pra_sia_material_props_t *mat);
double pra_sia_impedance_transmission(double z1_rayl, double z2_rayl);
double pra_sia_effective_modulus(double e_surface, double nu_surface);
double pra_sia_hertz_contact_time(double mass_kg, double v_vert_mps,
                                  double radius_m, double e_star_pa);

/* Full two-phase quadruped landing solver (enforces Babylonian isolation) */
int pra_sia_solve_landing(const pra_sia_impact_event_t *evt,
                          pra_sia_landing_plan_t *out_plan);

/* Modal resonator DSP rendering */
void pra_sia_synth_init(pra_sia_synth_state_t *state, double sample_rate_hz,
                        uint32_t seed);
void pra_sia_resonator_configure(pra_sia_modal_resonator_t *res,
                                 double freq_hz, double decay_s,
                                 double gain, double sample_rate_hz);
double pra_sia_resonator_tick(pra_sia_modal_resonator_t *res, double excitation);
size_t pra_sia_render_landing_pcm(pra_sia_synth_state_t *state,
                                  const pra_sia_landing_plan_t *plan,
                                  float *mono_out, size_t max_frames);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SURFACE_IMPACT_ACOUSTICS_KERNEL_H */
