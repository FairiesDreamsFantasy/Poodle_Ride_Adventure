/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Surface Impact Acoustics Kernel (C11 Implementation)
 *
 * Strictly zero-pseudoscience SI contact physics for 32 indoor/outdoor
 * surfaces, with Hertzian impact duration, acoustic impedance transmission,
 * two-phase quadruped limb touchdown, Coulomb micro-skid, and granular scatter.
 */

#include "surface_impact_acoustics_kernel.h"

#include <math.h>
#include <string.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static const double kPawYoungsModulusPa = 4.5e7; /* Soft paw pad + keratin composite */
static const double kPawPoissonRatio = 0.42;

static const pra_sia_material_props_t kMaterials[PRA_SIA_SURFACE_COUNT] = {
    { PRA_SURF_MARBLE, "marble", 2710.0, 5.5e10, 0.25, 0.0045, 0.01, 0.16, 0.0, 0.045, 420.0,
      { 1.00, 2.31, 3.74, 5.19 }, PRA_SURF_FLAG_INDOOR | PRA_SURF_FLAG_LOW_FRICTION },
    { PRA_SURF_HARDWOOD, "hardwood", 740.0, 1.15e10, 0.34, 0.022, 0.08, 0.42, 0.0, 0.022, 185.0,
      { 1.00, 1.92, 3.18, 4.65 }, PRA_SURF_FLAG_INDOOR | PRA_SURF_FLAG_HOLLOW_BODY },
    { PRA_SURF_CERAMIC_TILE, "ceramic_tile", 2350.0, 6.2e10, 0.22, 0.0055, 0.02, 0.19, 0.0, 0.018, 510.0,
      { 1.00, 2.18, 3.55, 4.92 }, PRA_SURF_FLAG_INDOOR | PRA_SURF_FLAG_LOW_FRICTION },
    { PRA_SURF_LINOLEUM, "linoleum", 1250.0, 1.8e9, 0.39, 0.068, 0.06, 0.38, 0.0, 0.012, 240.0,
      { 1.00, 1.76, 2.84, 4.10 }, PRA_SURF_FLAG_INDOOR },
    { PRA_SURF_CARPET, "carpet", 260.0, 4.2e6, 0.45, 0.340, 0.58, 0.82, 0.0, 0.016, 92.0,
      { 1.00, 1.54, 2.22, 3.05 }, PRA_SURF_FLAG_INDOOR },
    { PRA_SURF_TERRAZZO, "terrazzo", 2520.0, 4.8e10, 0.23, 0.0065, 0.02, 0.24, 0.0, 0.055, 390.0,
      { 1.00, 2.27, 3.68, 5.12 }, PRA_SURF_FLAG_INDOOR | PRA_SURF_FLAG_LOW_FRICTION },
    { PRA_SURF_SLATE, "slate", 2780.0, 6.4e10, 0.24, 0.0072, 0.02, 0.31, 0.0, 0.032, 365.0,
      { 1.00, 2.22, 3.60, 4.98 }, PRA_SURF_FLAG_INDOOR | PRA_SURF_FLAG_OUTDOOR },
    { PRA_SURF_CONCRETE, "concrete", 2400.0, 3.2e10, 0.20, 0.016, 0.03, 0.68, 0.0, 0.140, 290.0,
      { 1.00, 2.09, 3.41, 4.80 }, PRA_SURF_FLAG_INDOOR | PRA_SURF_FLAG_OUTDOOR },
    { PRA_SURF_BRICK, "brick", 1920.0, 1.7e10, 0.21, 0.024, 0.05, 0.72, 0.0, 0.075, 310.0,
      { 1.00, 2.04, 3.30, 4.62 }, PRA_SURF_FLAG_INDOOR | PRA_SURF_FLAG_OUTDOOR },
    { PRA_SURF_GLASS, "glass", 2500.0, 7.0e10, 0.22, 0.0018, 0.01, 0.15, 0.0, 0.012, 640.0,
      { 1.00, 2.41, 3.92, 5.64 }, PRA_SURF_FLAG_INDOOR | PRA_SURF_FLAG_LOW_FRICTION },
    { PRA_SURF_METAL_GRATE, "metal_grate", 7850.0, 2.0e11, 0.29, 0.0022, 0.02, 0.56, 0.0, 0.008, 480.0,
      { 1.00, 2.75, 4.38, 6.14 }, PRA_SURF_FLAG_INDOOR | PRA_SURF_FLAG_OUTDOOR | PRA_SURF_FLAG_METALLIC | PRA_SURF_FLAG_HOLLOW_BODY },
    { PRA_SURF_STEEL_DECK, "steel_deck", 7850.0, 2.05e11, 0.29, 0.0028, 0.02, 0.44, 0.0, 0.010, 330.0,
      { 1.00, 2.58, 4.11, 5.88 }, PRA_SURF_FLAG_INDOOR | PRA_SURF_FLAG_OUTDOOR | PRA_SURF_FLAG_METALLIC | PRA_SURF_FLAG_HOLLOW_BODY },
    { PRA_SURF_RUBBER_MAT, "rubber_mat", 1140.0, 1.8e7, 0.48, 0.210, 0.28, 0.92, 0.0, 0.018, 115.0,
      { 1.00, 1.61, 2.38, 3.24 }, PRA_SURF_FLAG_INDOOR },
    { PRA_SURF_CORK, "cork", 240.0, 2.5e7, 0.08, 0.165, 0.34, 0.62, 0.0, 0.014, 148.0,
      { 1.00, 1.68, 2.52, 3.46 }, PRA_SURF_FLAG_INDOOR },
    { PRA_SURF_BAMBOO, "bamboo", 680.0, 1.5e10, 0.32, 0.019, 0.07, 0.39, 0.0, 0.016, 225.0,
      { 1.00, 1.98, 3.27, 4.74 }, PRA_SURF_FLAG_INDOOR | PRA_SURF_FLAG_HOLLOW_BODY },
    { PRA_SURF_TATAMI, "tatami", 320.0, 1.4e7, 0.36, 0.245, 0.46, 0.64, 0.0, 0.055, 112.0,
      { 1.00, 1.59, 2.33, 3.19 }, PRA_SURF_FLAG_INDOOR },
    { PRA_SURF_GRASS, "grass", 420.0, 8.5e6, 0.40, 0.310, 0.62, 0.74, 0.002, 0.060, 98.0,
      { 1.00, 1.52, 2.18, 2.94 }, PRA_SURF_FLAG_OUTDOOR },
    { PRA_SURF_GRAVEL, "gravel", 1680.0, 2.4e8, 0.28, 0.145, 0.36, 0.61, 0.014, 0.080, 260.0,
      { 1.00, 1.88, 2.96, 4.21 }, PRA_SURF_FLAG_OUTDOOR | PRA_SURF_FLAG_GRANULAR },
    { PRA_SURF_SAND, "sand", 1580.0, 6.5e7, 0.31, 0.260, 0.48, 0.54, 0.0005, 0.090, 134.0,
      { 1.00, 1.64, 2.42, 3.31 }, PRA_SURF_FLAG_OUTDOOR | PRA_SURF_FLAG_GRANULAR },
    { PRA_SURF_DIRT, "dirt", 1480.0, 9.2e7, 0.32, 0.215, 0.42, 0.66, 0.0012, 0.110, 152.0,
      { 1.00, 1.70, 2.55, 3.58 }, PRA_SURF_FLAG_OUTDOOR | PRA_SURF_FLAG_GRANULAR },
    { PRA_SURF_MULCH, "mulch", 460.0, 1.2e7, 0.35, 0.295, 0.56, 0.69, 0.022, 0.075, 126.0,
      { 1.00, 1.63, 2.44, 3.37 }, PRA_SURF_FLAG_OUTDOOR | PRA_SURF_FLAG_GRANULAR },
    { PRA_SURF_SOIL, "soil", 1360.0, 5.4e7, 0.34, 0.255, 0.49, 0.71, 0.0008, 0.120, 130.0,
      { 1.00, 1.66, 2.48, 3.41 }, PRA_SURF_FLAG_OUTDOOR | PRA_SURF_FLAG_GRANULAR },
    { PRA_SURF_SNOW, "snow", 310.0, 5.2e6, 0.26, 0.380, 0.78, 0.22, 0.0018, 0.150, 86.0,
      { 1.00, 1.48, 2.11, 2.86 }, PRA_SURF_FLAG_OUTDOOR | PRA_SURF_FLAG_GRANULAR | PRA_SURF_FLAG_LOW_FRICTION },
    { PRA_SURF_ICE, "ice", 917.0, 9.1e9, 0.33, 0.0095, 0.03, 0.07, 0.0, 0.085, 445.0,
      { 1.00, 2.34, 3.81, 5.33 }, PRA_SURF_FLAG_OUTDOOR | PRA_SURF_FLAG_LOW_FRICTION },
    { PRA_SURF_COBBLESTONE, "cobblestone", 2580.0, 4.4e10, 0.24, 0.011, 0.04, 0.64, 0.0, 0.105, 340.0,
      { 1.00, 2.14, 3.49, 4.86 }, PRA_SURF_FLAG_OUTDOOR },
    { PRA_SURF_ASPHALT, "asphalt", 2320.0, 1.1e10, 0.30, 0.042, 0.06, 0.78, 0.0, 0.120, 245.0,
      { 1.00, 1.95, 3.12, 4.44 }, PRA_SURF_FLAG_OUTDOOR },
    { PRA_SURF_WOOD_DECK, "wood_deck", 620.0, 9.8e9, 0.35, 0.028, 0.11, 0.51, 0.0, 0.036, 162.0,
      { 1.00, 1.86, 3.04, 4.42 }, PRA_SURF_FLAG_OUTDOOR | PRA_SURF_FLAG_HOLLOW_BODY },
    { PRA_SURF_STONE_PAVER, "stone_paver", 2480.0, 3.9e10, 0.23, 0.013, 0.04, 0.67, 0.0, 0.065, 355.0,
      { 1.00, 2.16, 3.52, 4.91 }, PRA_SURF_FLAG_OUTDOOR },
    { PRA_SURF_MUD, "mud", 1720.0, 3.1e6, 0.46, 0.420, 0.54, 0.29, 0.0002, 0.100, 82.0,
      { 1.00, 1.44, 2.02, 2.74 }, PRA_SURF_FLAG_OUTDOOR | PRA_SURF_FLAG_FLUID_COUPLED | PRA_SURF_FLAG_LOW_FRICTION },
    { PRA_SURF_MOSS, "moss", 290.0, 3.6e6, 0.41, 0.360, 0.72, 0.58, 0.0, 0.045, 88.0,
      { 1.00, 1.49, 2.14, 2.89 }, PRA_SURF_FLAG_OUTDOOR },
    { PRA_SURF_WET_STONE, "wet_stone", 2640.0, 5.1e10, 0.24, 0.0085, 0.02, 0.21, 0.0, 0.080, 385.0,
      { 1.00, 2.24, 3.64, 5.06 }, PRA_SURF_FLAG_OUTDOOR | PRA_SURF_FLAG_LOW_FRICTION | PRA_SURF_FLAG_FLUID_COUPLED },
    { PRA_SURF_SHALLOW_WATER, "shallow_water", 998.0, 2.2e9, 0.49, 0.480, 0.12, 0.18, 0.0, 0.040, 210.0,
      { 1.00, 1.72, 2.68, 3.85 }, PRA_SURF_FLAG_OUTDOOR | PRA_SURF_FLAG_FLUID_COUPLED | PRA_SURF_FLAG_LOW_FRICTION }
};

static double clamp_d(double x, double lo, double hi) {
    if (!isfinite(x)) return lo;
    if (x < lo) return lo;
    if (x > hi) return hi;
    return x;
}

static uint32_t xorshift32(uint32_t *state) {
    uint32_t x = *state;
    if (x == 0u) x = 0x9E3779B9u;
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    *state = x;
    return x;
}

static double rand_unit_01(uint32_t *state) {
    return (double)(xorshift32(state) >> 8) * (1.0 / 16777216.0);
}

const pra_sia_material_props_t *pra_sia_get_material(pra_sia_surface_id_t id) {
    uint32_t idx = (uint32_t)id;
    if (idx >= PRA_SIA_SURFACE_COUNT) {
        idx = (uint32_t)PRA_SURF_HARDWOOD;
    }
    return &kMaterials[idx];
}

double pra_sia_longitudinal_speed(const pra_sia_material_props_t *mat) {
    if (!mat || mat->density_kg_m3 <= 0.0 || mat->youngs_modulus_pa <= 0.0) {
        return 343.0;
    }
    double nu = clamp_d(mat->poisson_ratio, 0.0, 0.495);
    double factor = (1.0 - nu) / ((1.0 + nu) * (1.0 - 2.0 * nu));
    double c = sqrt((mat->youngs_modulus_pa * factor) / mat->density_kg_m3);
    return clamp_d(c, 45.0, 6800.0);
}

double pra_sia_acoustic_impedance(const pra_sia_material_props_t *mat) {
    if (!mat) return 1.0e5;
    return mat->density_kg_m3 * pra_sia_longitudinal_speed(mat);
}

double pra_sia_impedance_transmission(double z1_rayl, double z2_rayl) {
    if (!isfinite(z1_rayl) || !isfinite(z2_rayl) || z1_rayl <= 0.0 || z2_rayl <= 0.0) {
        return 0.0;
    }
    double sum = z1_rayl + z2_rayl;
    double t = (4.0 * z1_rayl * z2_rayl) / (sum * sum);
    return clamp_d(t, 0.0, 1.0);
}

double pra_sia_effective_modulus(double e_surface, double nu_surface) {
    double e_s = clamp_d(e_surface, 1.0e5, 5.0e11);
    double nu_s = clamp_d(nu_surface, 0.0, 0.495);
    double inv_e = ((1.0 - kPawPoissonRatio * kPawPoissonRatio) / kPawYoungsModulusPa) +
                   ((1.0 - nu_s * nu_s) / e_s);
    if (inv_e <= 1.0e-15) return kPawYoungsModulusPa;
    return 1.0 / inv_e;
}

double pra_sia_hertz_contact_time(double mass_kg, double v_vert_mps,
                                  double radius_m, double e_star_pa) {
    double m = clamp_d(mass_kg, 2.0, 250.0);
    double v = clamp_d(fabs(v_vert_mps), 0.15, 20.0);
    double r = clamp_d(radius_m, 0.015, 0.12);
    double e_star = clamp_d(e_star_pa, 1.0e5, 1.0e11);
    /* Hertzian elastic sphere contact duration: tau = 2.87 * (m^2 / (R * E*^2 * v))^(1/5) */
    double ratio = (m * m) / (r * e_star * e_star * v);
    double tau = 2.87 * pow(ratio, 0.2);
    return clamp_d(tau, 0.0015, 0.045);
}

static void populate_limb_phase(const pra_sia_material_props_t *mat,
                                double limb_mass_kg,
                                double v_vert_mps,
                                double paw_radius_m,
                                double e_star_pa,
                                double transmission_t,
                                double onset_delay_s,
                                double wetness,
                                pra_sia_limb_phase_t *phase) {
    double tau = pra_sia_hertz_contact_time(limb_mass_kg, v_vert_mps, paw_radius_m, e_star_pa);
    double energy = 0.5 * limb_mass_kg * v_vert_mps * v_vert_mps;
    double peak_force = (M_PI * limb_mass_kg * v_vert_mps) / (2.0 * tau);
    double hardness_norm = clamp_d(log10(mat->youngs_modulus_pa / 1.0e6) / 5.5, 0.08, 1.0);
    double wet_damp = 1.0 - 0.18 * wetness;

    phase->onset_delay_s = onset_delay_s;
    phase->peak_force_n = peak_force;
    phase->hertz_contact_s = tau;
    phase->energy_joules = energy;
    phase->transient_gain = clamp_d(sqrt(energy / 180.0) * (0.35 + 0.65 * transmission_t), 0.05, 1.0);
    phase->transient_cutoff_hz = clamp_d((0.65 / tau) * (0.65 + 1.15 * hardness_norm) * wet_damp,
                                         240.0, 9200.0);

    for (uint32_t i = 0; i < PRA_SIA_MODAL_COUNT; ++i) {
        double ratio = mat->modal_ratios[i];
        double f_hz = clamp_d(mat->fundamental_hz * ratio * (1.0 - 0.04 * wetness), 48.0, 11500.0);
        double eta_eff = clamp_d(mat->loss_factor_eta * (1.0 + 0.35 * (double)i + 0.25 * wetness),
                                 0.0015, 0.75);
        double q_val = clamp_d(1.0 / eta_eff, 1.4, 320.0);
        /* 60 dB modal ring-down time T60 = 2.2 / (f * eta) */
        double decay = clamp_d(2.2 / (f_hz * eta_eff), 0.012, 0.68);
        double mode_weight = (1.0 / (1.0 + 0.55 * (double)i)) *
                             (1.0 - 0.55 * mat->absorption_1khz);
        if ((mat->flags & PRA_SURF_FLAG_HOLLOW_BODY) && i == 0u) {
            mode_weight *= 1.32;
        }
        phase->modes[i].freq_hz = f_hz;
        phase->modes[i].decay_s = decay;
        phase->modes[i].q_factor = q_val;
        phase->modes[i].gain = clamp_d(phase->transient_gain * mode_weight * 0.62, 0.005, 0.85);
    }
}

int pra_sia_solve_landing(const pra_sia_impact_event_t *evt,
                          pra_sia_landing_plan_t *out_plan) {
    if (!evt || !out_plan) return -1;
    memset(out_plan, 0, sizeof(*out_plan));

    /* Strict Babylonian isolation guard (Olga-Olivia & Priscilla) */
    if (evt->character_class == PRA_CHAR_CLASS_BABYLONIAN_ISOLATED) {
        out_plan->valid = 0u;
        out_plan->babylonian_blocked = 1u;
        out_plan->surface_id = evt->surface_id;
        return 1;
    }

    const pra_sia_material_props_t *mat = pra_sia_get_material(evt->surface_id);
    double mass = clamp_d(evt->rider_poodle_mass_kg, 8.0, 180.0);
    double v_vert = clamp_d(fabs(evt->vertical_speed_mps), 0.25, 14.0);
    double v_horiz = clamp_d(fabs(evt->horizontal_speed_mps), 0.0, 16.0);
    double radius = clamp_d(evt->paw_radius_m, 0.02, 0.08);
    double wetness = clamp_d(evt->wetness_0_to_1, 0.0, 1.0);

    double c_long = pra_sia_longitudinal_speed(mat);
    double z_surf = pra_sia_acoustic_impedance(mat);
    double t_coeff = pra_sia_impedance_transmission(PRA_SIA_HOOF_IMPEDANCE_SI, z_surf);
    double e_star = pra_sia_effective_modulus(mat->youngs_modulus_pa, mat->poisson_ratio);

    out_plan->valid = 1u;
    out_plan->babylonian_blocked = 0u;
    out_plan->surface_id = mat->id;
    out_plan->longitudinal_wave_speed_mps = c_long;
    out_plan->acoustic_impedance_rayl = z_surf;
    out_plan->energy_transmission_coeff = t_coeff;
    out_plan->combined_effective_modulus_pa = e_star;

    /* Quadruped two-phase touchdown: forelimbs absorb 62%, hindlimbs follow 32..88ms later */
    double speed_factor = clamp_d(1.0 - (v_horiz / 18.0), 0.35, 1.0);
    double hind_delay_s = clamp_d(0.032 + 0.056 * speed_factor, 0.032, 0.088);

    populate_limb_phase(mat, mass * PRA_SIA_FORELIMB_SHARE, v_vert, radius,
                        e_star, t_coeff, 0.0, wetness, &out_plan->forelimb);
    populate_limb_phase(mat, mass * PRA_SIA_HINDLIMB_SHARE, v_vert * 0.92, radius,
                        e_star, t_coeff, hind_delay_s, wetness, &out_plan->hindlimb);

    /* Coulomb braking shear & micro-skid on low-friction or fast horizontal landings */
    double mu_eff = clamp_d(mat->friction_kinetic_mu * (1.0 - 0.38 * wetness), 0.04, 0.98);
    if (v_horiz >= 1.4 && (mu_eff < 0.34 || (mat->flags & PRA_SURF_FLAG_LOW_FRICTION))) {
        double decel = mu_eff * PRA_SIA_GRAVITY_SI;
        double slip_t = clamp_d((v_horiz * 0.28) / (decel + 0.5), 0.035, 0.42);
        double slip_d = 0.5 * decel * slip_t * slip_t;
        out_plan->skid.active = 1u;
        out_plan->skid.duration_s = slip_t;
        out_plan->skid.slip_distance_m = slip_d;
        out_plan->skid.shear_force_n = mu_eff * mass * PRA_SIA_GRAVITY_SI;
        out_plan->skid.bandpass_center_hz = clamp_d(1150.0 + 1850.0 * (1.0 - mu_eff), 900.0, 3800.0);
        out_plan->skid.bandpass_q = (mat->id == PRA_SURF_ICE) ? 4.8 : 2.6;
        out_plan->skid.gain = clamp_d((v_horiz / 10.0) * (0.45 - mu_eff) * 1.4, 0.04, 0.55);
    }

    /* Granular particle scatter (gravel, sand, dirt, mulch, soil, snow) */
    if ((mat->flags & PRA_SURF_FLAG_GRANULAR) && mat->grain_diameter_m > 0.0) {
        uint32_t rng = evt->deterministic_seed ^ ((uint32_t)mat->id * 2654435761u);
        double impact_intensity = clamp_d((v_vert + 0.5 * v_horiz) / 8.0, 0.25, 1.0);
        uint32_t count = (uint32_t)clamp_d(6.0 + 14.0 * impact_intensity, 6.0, (double)PRA_SIA_MAX_GRAIN_EVENTS);
        out_plan->grain_count = count;
        double grain_base_hz = clamp_d(1200.0 / sqrt(mat->grain_diameter_m * 1000.0 + 0.2), 680.0, 5600.0);
        for (uint32_t g = 0; g < count; ++g) {
            double u1 = rand_unit_01(&rng);
            double u2 = rand_unit_01(&rng);
            double u3 = rand_unit_01(&rng);
            out_plan->grains[g].delay_s = 0.008 + (0.045 + 0.14 * impact_intensity) * u1 * u1;
            out_plan->grains[g].center_freq_hz = clamp_d(grain_base_hz * (0.72 + 0.65 * u2), 450.0, 7400.0);
            out_plan->grains[g].bandwidth_hz = out_plan->grains[g].center_freq_hz * (0.28 + 0.32 * u3);
            out_plan->grains[g].amplitude = clamp_d(impact_intensity * (0.12 + 0.24 * (1.0 - u1)), 0.02, 0.40);
            out_plan->grains[g].duration_s = clamp_d(0.006 + 0.018 * u3, 0.005, 0.028);
        }
    }

    return 0;
}

void pra_sia_synth_init(pra_sia_synth_state_t *state, double sample_rate_hz, uint32_t seed) {
    if (!state) return;
    memset(state, 0, sizeof(*state));
    state->sample_rate_hz = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    state->rng_state = (seed != 0u) ? seed : 0xA5A51337u;
}

void pra_sia_resonator_configure(pra_sia_modal_resonator_t *res,
                                 double freq_hz, double decay_s,
                                 double gain, double sample_rate_hz) {
    if (!res) return;
    double fs = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    double f = clamp_d(freq_hz, 20.0, fs * 0.45);
    double d = clamp_d(decay_s, 0.005, 2.5);
    double r = exp(-6.90775527898 / (d * fs)); /* 60 dB decay pole radius */
    double w = 2.0 * M_PI * f / fs;
    res->a1 = -2.0 * r * cos(w);
    res->a2 = r * r;
    res->b0 = clamp_d(gain, 0.0, 2.0) * (1.0 - r);
    res->y1 = 0.0;
    res->y2 = 0.0;
}

double pra_sia_resonator_tick(pra_sia_modal_resonator_t *res, double excitation) {
    if (!res) return 0.0;
    double y = res->b0 * excitation - res->a1 * res->y1 - res->a2 * res->y2;
    if (!isfinite(y) || fabs(y) < 1.0e-24) y = 0.0;
    res->y2 = res->y1;
    res->y1 = y;
    return y;
}

size_t pra_sia_render_landing_pcm(pra_sia_synth_state_t *state,
                                  const pra_sia_landing_plan_t *plan,
                                  float *mono_out, size_t max_frames) {
    if (!state || !plan || !mono_out || max_frames == 0u || !plan->valid || plan->babylonian_blocked) {
        return 0u;
    }

    double fs = state->sample_rate_hz;
    for (uint32_t i = 0; i < PRA_SIA_MODAL_COUNT; ++i) {
        pra_sia_resonator_configure(&state->fore_modes[i],
                                    plan->forelimb.modes[i].freq_hz,
                                    plan->forelimb.modes[i].decay_s,
                                    plan->forelimb.modes[i].gain, fs);
        pra_sia_resonator_configure(&state->hind_modes[i],
                                    plan->hindlimb.modes[i].freq_hz,
                                    plan->hindlimb.modes[i].decay_s,
                                    plan->hindlimb.modes[i].gain, fs);
    }

    size_t fore_pulse_len = (size_t)clamp_d(plan->forelimb.hertz_contact_s * fs, 12.0, 2400.0);
    size_t hind_onset = (size_t)clamp_d(plan->hindlimb.onset_delay_s * fs, 0.0, (double)max_frames);
    size_t hind_pulse_len = (size_t)clamp_d(plan->hindlimb.hertz_contact_s * fs, 12.0, 2400.0);
    size_t skid_len = plan->skid.active ? (size_t)clamp_d(plan->skid.duration_s * fs, 0.0, (double)max_frames) : 0u;

    for (size_t n = 0; n < max_frames; ++n) {
        double fore_exc = 0.0;
        if (n < fore_pulse_len) {
            double p = (double)n / (double)fore_pulse_len;
            fore_exc = sin(M_PI * p) * plan->forelimb.transient_gain;
        }

        double hind_exc = 0.0;
        if (n >= hind_onset && n < hind_onset + hind_pulse_len) {
            double p = (double)(n - hind_onset) / (double)hind_pulse_len;
            hind_exc = sin(M_PI * p) * plan->hindlimb.transient_gain;
        }

        double acc = 0.25 * (fore_exc + hind_exc);
        for (uint32_t i = 0; i < PRA_SIA_MODAL_COUNT; ++i) {
            acc += pra_sia_resonator_tick(&state->fore_modes[i], fore_exc);
            acc += pra_sia_resonator_tick(&state->hind_modes[i], hind_exc);
        }

        if (plan->skid.active && n < skid_len) {
            double env = 1.0 - ((double)n / (double)skid_len);
            double noise = (rand_unit_01(&state->rng_state) * 2.0) - 1.0;
            acc += noise * env * plan->skid.gain * 0.35;
        }

        if (!isfinite(acc)) acc = 0.0;
        if (acc > 0.98) acc = 0.98;
        if (acc < -0.98) acc = -0.98;
        mono_out[n] = (float)acc;
    }

    return max_frames;
}
