/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file particle_fluid_sim.h
 * @brief Fixed-capacity 256-particle atmospheric physics pool (dust, pollen,
 *        rain, tea steam, Sky Ramp shimmer) with quadratic air drag, buoyancy,
 *        and divergence-free analytical wind vortex field.
 */

#ifndef PRA_ENGINE_PARTICLE_FLUID_SIM_H
#define PRA_ENGINE_PARTICLE_FLUID_SIM_H

#include <stdint.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PARTICLE_POOL_CAP       256

#define PRA_PARTICLE_KIND_DUST      0u
#define PRA_PARTICLE_KIND_POLLEN    1u
#define PRA_PARTICLE_KIND_RAIN      2u
#define PRA_PARTICLE_KIND_TEA_STEAM 3u
#define PRA_PARTICLE_KIND_SHIMMER   4u
#define PRA_PARTICLE_KIND_SPLASH    5u

#define PRA_PARTICLE_ERR_OK         0
#define PRA_PARTICLE_ERR_INVALID_ARG (-1)

typedef struct PraParticle {
    double   x_ft;
    double   y_ft;
    double   z_ft;
    double   vx_fps;
    double   vy_fps;
    double   vz_fps;
    double   age_sec;
    double   lifetime_sec;
    double   drag_coeff;
    double   buoyancy_fps2;
    double   size_px;
    double   alpha;
    uint8_t  kind;
    uint8_t  active;
} PraParticle;

typedef struct PraWindField {
    double base_vx_fps;
    double base_vy_fps;
    double gust_amp_fps;
    double gust_freq_hz;
    double vortex_x_ft;
    double vortex_y_ft;
    double vortex_strength;
    double vortex_core_ft;
} PraWindField;

typedef struct PraParticleSystem {
    PraParticle  pool[PRA_PARTICLE_POOL_CAP];
    uint32_t     next_overwrite_idx;
    uint32_t     active_count;
    uint32_t     max_allowed_particles;
    double       sim_time_sec;
    PraWindField wind;
} PraParticleSystem;

int32_t pra_psys_init(PraParticleSystem *sys, uint32_t max_allowed_particles);
int32_t pra_psys_set_wind(PraParticleSystem *sys, const PraWindField *wind);

int32_t pra_psys_sample_wind(const PraWindField *wind,
                             double x_ft, double y_ft, double time_sec,
                             double *out_wx, double *out_wy);

int32_t pra_psys_spawn(PraParticleSystem *sys,
                       uint8_t kind,
                       double x_ft, double y_ft, double z_ft,
                       double vx_fps, double vy_fps, double vz_fps,
                       double lifetime_sec,
                       double size_px);

int32_t pra_psys_emit_landing_burst(PraParticleSystem *sys,
                                    uint8_t kind,
                                    double x_ft, double y_ft,
                                    double impact_speed_fps,
                                    uint32_t requested_count);

int32_t pra_psys_step(PraParticleSystem *sys, double dt_sec);
int32_t pra_psys_clear(PraParticleSystem *sys);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_PARTICLE_FLUID_SIM_H */
