/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file weather_lighting_diurnal.h
 * @brief Solar ephemeris, diurnal luminance, Planckian Kelvin-to-RGB color
 *        temperature, Storybook 16:00-03:00 blue-light wellness schedule,
 *        precipitation wetness integrator, and Beer-Lambert visibility fog.
 */

#ifndef PRA_ENGINE_WEATHER_LIGHTING_DIURNAL_H
#define PRA_ENGINE_WEATHER_LIGHTING_DIURNAL_H

#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_NIGHT_MODE_START_HOUR   16
#define PRA_NIGHT_MODE_END_HOUR     3

#define PRA_WEATHER_CLEAR           0
#define PRA_WEATHER_OVERCAST        1
#define PRA_WEATHER_LIGHT_RAIN      2
#define PRA_WEATHER_HEAVY_RAIN      3
#define PRA_WEATHER_MORNING_MIST    4

#define PRA_DIURNAL_ERR_OK          0
#define PRA_DIURNAL_ERR_INVALID_ARG (-1)

typedef struct PraSolarPosition {
    double declination_deg;
    double hour_angle_deg;
    double elevation_deg;
    double azimuth_deg;
    double air_mass;
} PraSolarPosition;

typedef struct PraLightingState {
    double ambient_luminance;
    double sun_intensity;
    double color_temp_kelvin;
    double rgb_r;
    double rgb_g;
    double rgb_b;
    double blue_light_attenuation;
    int32_t storybook_night_mode_active;
} PraLightingState;

typedef struct PraSurfaceWetnessState {
    double wetness;              /* [0.0 dry, 1.0 saturated] */
    double effective_friction;
    double acoustic_damping_db;
} PraSurfaceWetnessState;

int32_t pra_diurnal_is_storybook_night_mode(int32_t hour_24, int32_t minute);

int32_t pra_diurnal_compute_solar_position(int32_t day_of_year,
                                           double local_solar_hour,
                                           double latitude_deg,
                                           PraSolarPosition *out_pos);

int32_t pra_diurnal_kelvin_to_rgb(double kelvin,
                                  double *out_r,
                                  double *out_g,
                                  double *out_b);

int32_t pra_diurnal_evaluate_lighting(int32_t hour_24,
                                      int32_t minute,
                                      int32_t day_of_year,
                                      double latitude_deg,
                                      int32_t weather_kind,
                                      PraLightingState *out_light);

int32_t pra_diurnal_step_surface_wetness(PraSurfaceWetnessState *state,
                                         int32_t weather_kind,
                                         int32_t is_outdoor,
                                         double base_friction,
                                         double dt_sec);

double pra_diurnal_fog_factor(double distance_ft,
                              double density_per_ft,
                              int32_t use_squared_exp);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_WEATHER_LIGHTING_DIURNAL_H */
