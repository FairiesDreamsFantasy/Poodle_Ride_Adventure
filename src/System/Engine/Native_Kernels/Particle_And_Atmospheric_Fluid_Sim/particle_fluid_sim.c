/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file particle_fluid_sim.c
 * @brief Deterministic C11 fixed-pool atmospheric particle integrator with
 *        Lamb-Oseen vortex wind field, quadratic drag, and landing bursts.
 */

#include "particle_fluid_sim.h"
#include <math.h>
#include <string.h>

#define PRA_PSYS_PI       3.14159265358979323846
#define PRA_PSYS_GRAV     32.174
#define PRA_PSYS_EPS      1.0e-9

int32_t pra_psys_init(PraParticleSystem *sys, uint32_t max_allowed_particles) {
    if (!sys) return PRA_PARTICLE_ERR_INVALID_ARG;
    memset(sys, 0, sizeof(*sys));
    if (max_allowed_particles == 0u || max_allowed_particles > PRA_PARTICLE_POOL_CAP) {
        max_allowed_particles = PRA_PARTICLE_POOL_CAP;
    }
    sys->max_allowed_particles = max_allowed_particles;
    sys->wind.vortex_core_ft = 12.0;
    return PRA_PARTICLE_ERR_OK;
}

int32_t pra_psys_set_wind(PraParticleSystem *sys, const PraWindField *wind) {
    if (!sys || !wind) return PRA_PARTICLE_ERR_INVALID_ARG;
    sys->wind = *wind;
    if (!(sys->wind.vortex_core_ft > 0.5)) {
        sys->wind.vortex_core_ft = 12.0;
    }
    return PRA_PARTICLE_ERR_OK;
}

int32_t pra_psys_sample_wind(const PraWindField *wind,
                             double x_ft, double y_ft, double time_sec,
                             double *out_wx, double *out_wy) {
    if (!wind || !out_wx || !out_wy) return PRA_PARTICLE_ERR_INVALID_ARG;
    double gust = wind->gust_amp_fps * sin(2.0 * PRA_PSYS_PI * wind->gust_freq_hz * time_sec + 0.04 * x_ft);
    double wx = wind->base_vx_fps + gust;
    double wy = wind->base_vy_fps + 0.35 * gust;

    /* Lamb-Oseen tangential vortex velocity */
    if (fabs(wind->vortex_strength) > PRA_PSYS_EPS) {
        double dx = x_ft - wind->vortex_x_ft;
        double dy = y_ft - wind->vortex_y_ft;
        double r2 = dx * dx + dy * dy;
        double r = sqrt(r2);
        if (r > PRA_PSYS_EPS) {
            double rc2 = wind->vortex_core_ft * wind->vortex_core_ft;
            double v_theta = (wind->vortex_strength / (2.0 * PRA_PSYS_PI * r)) * (1.0 - exp(-r2 / rc2));
            wx += -v_theta * (dy / r);
            wy +=  v_theta * (dx / r);
        }
    }

    *out_wx = wx;
    *out_wy = wy;
    return PRA_PARTICLE_ERR_OK;
}

static void configure_particle_physics(PraParticle *p, uint8_t kind) {
    switch (kind) {
        case PRA_PARTICLE_KIND_TEA_STEAM:
            p->drag_coeff = 1.8;
            p->buoyancy_fps2 = PRA_PSYS_GRAV + 2.4;
            break;
        case PRA_PARTICLE_KIND_POLLEN:
            p->drag_coeff = 2.6;
            p->buoyancy_fps2 = PRA_PSYS_GRAV - 0.8;
            break;
        case PRA_PARTICLE_KIND_SHIMMER:
            p->drag_coeff = 1.2;
            p->buoyancy_fps2 = PRA_PSYS_GRAV + 1.1;
            break;
        case PRA_PARTICLE_KIND_RAIN:
            p->drag_coeff = 0.25;
            p->buoyancy_fps2 = 0.0;
            break;
        case PRA_PARTICLE_KIND_SPLASH:
            p->drag_coeff = 0.65;
            p->buoyancy_fps2 = 0.0;
            break;
        case PRA_PARTICLE_KIND_DUST:
        default:
            p->drag_coeff = 1.45;
            p->buoyancy_fps2 = PRA_PSYS_GRAV * 0.68;
            break;
    }
}

int32_t pra_psys_spawn(PraParticleSystem *sys,
                       uint8_t kind,
                       double x_ft, double y_ft, double z_ft,
                       double vx_fps, double vy_fps, double vz_fps,
                       double lifetime_sec,
                       double size_px) {
    if (!sys || !(lifetime_sec > PRA_PSYS_EPS)) {
        return PRA_PARTICLE_ERR_INVALID_ARG;
    }
    uint32_t cap = sys->max_allowed_particles;
    uint32_t slot = sys->next_overwrite_idx % cap;

    /* Prefer an inactive slot before overwriting oldest ring entry */
    for (uint32_t i = 0u; i < cap; ++i) {
        uint32_t probe = (sys->next_overwrite_idx + i) % cap;
        if (!sys->pool[probe].active) {
            slot = probe;
            break;
        }
    }

    PraParticle *p = &sys->pool[slot];
    if (!p->active) {
        sys->active_count++;
    }
    memset(p, 0, sizeof(*p));
    p->x_ft = x_ft;
    p->y_ft = y_ft;
    p->z_ft = z_ft;
    p->vx_fps = vx_fps;
    p->vy_fps = vy_fps;
    p->vz_fps = vz_fps;
    p->age_sec = 0.0;
    p->lifetime_sec = lifetime_sec;
    p->size_px = (size_px > 0.5) ? size_px : 3.0;
    p->alpha = 1.0;
    p->kind = kind;
    p->active = 1u;
    configure_particle_physics(p, kind);

    sys->next_overwrite_idx = (slot + 1u) % cap;
    return PRA_PARTICLE_ERR_OK;
}

int32_t pra_psys_emit_landing_burst(PraParticleSystem *sys,
                                    uint8_t kind,
                                    double x_ft, double y_ft,
                                    double impact_speed_fps,
                                    uint32_t requested_count) {
    if (!sys || requested_count == 0u) return PRA_PARTICLE_ERR_INVALID_ARG;
    uint32_t count = requested_count;
    if (count > 24u) count = 24u;
    double speed_scale = fmin(2.2, fmax(0.4, fabs(impact_speed_fps) / 14.0));

    for (uint32_t i = 0u; i < count; ++i) {
        double angle = (2.0 * PRA_PSYS_PI * (double)i) / (double)count;
        double radial = (2.5 + 1.8 * (double)(i % 3u)) * speed_scale;
        double vz = (3.0 + 1.4 * (double)((i + 1u) % 3u)) * speed_scale;
        pra_psys_spawn(sys, kind, x_ft, y_ft, 0.08,
                       cos(angle) * radial, sin(angle) * radial, vz,
                       0.45 + 0.12 * (double)(i % 4u),
                       2.5 + 0.8 * (double)(i % 3u));
    }
    return PRA_PARTICLE_ERR_OK;
}

int32_t pra_psys_step(PraParticleSystem *sys, double dt_sec) {
    if (!sys || !(dt_sec >= 0.0)) return PRA_PARTICLE_ERR_INVALID_ARG;
    sys->sim_time_sec += dt_sec;

    uint32_t alive = 0u;
    for (uint32_t i = 0u; i < sys->max_allowed_particles; ++i) {
        PraParticle *p = &sys->pool[i];
        if (!p->active) continue;

        p->age_sec += dt_sec;
        if (p->age_sec >= p->lifetime_sec) {
            p->active = 0u;
            p->alpha = 0.0;
            continue;
        }

        double wx = 0.0, wy = 0.0;
        pra_psys_sample_wind(&sys->wind, p->x_ft, p->y_ft, sys->sim_time_sec, &wx, &wy);

        double ax = -p->drag_coeff * (p->vx_fps - wx);
        double ay = -p->drag_coeff * (p->vy_fps - wy);
        double az = -p->drag_coeff * p->vz_fps + (p->buoyancy_fps2 - PRA_PSYS_GRAV);

        p->vx_fps += ax * dt_sec;
        p->vy_fps += ay * dt_sec;
        p->vz_fps += az * dt_sec;

        p->x_ft += p->vx_fps * dt_sec;
        p->y_ft += p->vy_fps * dt_sec;
        p->z_ft += p->vz_fps * dt_sec;

        if (p->z_ft < 0.0) {
            p->z_ft = 0.0;
            if (p->vz_fps < 0.0) {
                p->vz_fps = -0.25 * p->vz_fps;
                p->vx_fps *= 0.65;
                p->vy_fps *= 0.65;
            }
        }

        double norm_age = p->age_sec / p->lifetime_sec;
        p->alpha = (norm_age < 0.15) ? (norm_age / 0.15) : (1.0 - (norm_age - 0.15) / 0.85);
        if (p->alpha < 0.0) p->alpha = 0.0;
        if (p->alpha > 1.0) p->alpha = 1.0;
        alive++;
    }
    sys->active_count = alive;
    return PRA_PARTICLE_ERR_OK;
}

int32_t pra_psys_clear(PraParticleSystem *sys) {
    if (!sys) return PRA_PARTICLE_ERR_INVALID_ARG;
    memset(sys->pool, 0, sizeof(sys->pool));
    sys->active_count = 0u;
    sys->next_overwrite_idx = 0u;
    return PRA_PARTICLE_ERR_OK;
}
