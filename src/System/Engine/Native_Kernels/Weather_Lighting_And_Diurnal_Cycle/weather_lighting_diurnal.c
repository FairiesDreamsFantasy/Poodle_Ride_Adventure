/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file weather_lighting_diurnal.c
 * @brief Deterministic C11 solar ephemeris, Planckian Kelvin->RGB, Storybook
 *        16:00-03:00 Night Mode blue-light reduction, wetness, and fog kernels.
 */

#include "weather_lighting_diurnal.h"
#include <math.h>
#include <string.h>

#define PRA_PI          3.14159265358979323846
#define PRA_DEG2RAD     (PRA_PI / 180.0)
#define PRA_RAD2DEG     (180.0 / PRA_PI)

static double clamp01(double v) {
    if (v < 0.0) return 0.0;
    if (v > 1.0) return 1.0;
    return v;
}

int32_t pra_diurnal_is_storybook_night_mode(int32_t hour_24, int32_t minute) {
    if (hour_24 < 0 || hour_24 > 23 || minute < 0 || minute > 59) {
        return 0;
    }
    /* Fixed wellness window: 16:00 (inclusive) through 03:00 (exclusive of 03:01+) */
    if (hour_24 >= PRA_NIGHT_MODE_START_HOUR) {
        return 1;
    }
    if (hour_24 < PRA_NIGHT_MODE_END_HOUR) {
        return 1;
    }
    if (hour_24 == PRA_NIGHT_MODE_END_HOUR && minute == 0) {
        return 1;
    }
    return 0;
}

int32_t pra_diurnal_compute_solar_position(int32_t day_of_year,
                                           double local_solar_hour,
                                           double latitude_deg,
                                           PraSolarPosition *out_pos) {
    if (!out_pos) {
        return PRA_DIURNAL_ERR_INVALID_ARG;
    }
    memset(out_pos, 0, sizeof(*out_pos));
    if (day_of_year < 1) day_of_year = 1;
    if (day_of_year > 366) day_of_year = 366;
    if (latitude_deg < -89.9) latitude_deg = -89.9;
    if (latitude_deg > 89.9) latitude_deg = 89.9;

    /* Cooper's solar declination equation */
    double decl_deg = 23.44 * sin(PRA_DEG2RAD * (360.0 / 365.0) * (double)(284 + day_of_year));
    double ha_deg = 15.0 * (local_solar_hour - 12.0);

    double lat_r = latitude_deg * PRA_DEG2RAD;
    double dec_r = decl_deg * PRA_DEG2RAD;
    double ha_r  = ha_deg * PRA_DEG2RAD;

    double sin_el = sin(lat_r) * sin(dec_r) + cos(lat_r) * cos(dec_r) * cos(ha_r);
    if (sin_el < -1.0) sin_el = -1.0;
    if (sin_el >  1.0) sin_el =  1.0;
    double el_r = asin(sin_el);
    double el_deg = el_r * PRA_RAD2DEG;

    double cos_el = cos(el_r);
    double az_deg = 180.0;
    if (fabs(cos_el) > 1.0e-6) {
        double cos_az = (sin(dec_r) - sin(el_r) * sin(lat_r)) / (cos_el * cos(lat_r));
        if (cos_az < -1.0) cos_az = -1.0;
        if (cos_az >  1.0) cos_az =  1.0;
        az_deg = acos(cos_az) * PRA_RAD2DEG;
        if (ha_deg > 0.0) {
            az_deg = 360.0 - az_deg;
        }
    }

    /* Kasten-Young (1989) atmospheric air mass */
    double air_mass = 38.0;
    if (el_deg > 0.5) {
        air_mass = 1.0 / (sin_el + 0.50572 * pow(el_deg + 6.07995, -1.6364));
    }

    out_pos->declination_deg = decl_deg;
    out_pos->hour_angle_deg = ha_deg;
    out_pos->elevation_deg = el_deg;
    out_pos->azimuth_deg = az_deg;
    out_pos->air_mass = air_mass;
    return PRA_DIURNAL_ERR_OK;
}

int32_t pra_diurnal_kelvin_to_rgb(double kelvin,
                                  double *out_r,
                                  double *out_g,
                                  double *out_b) {
    if (!out_r || !out_g || !out_b) {
        return PRA_DIURNAL_ERR_INVALID_ARG;
    }
    double k = kelvin;
    if (k < 1000.0) k = 1000.0;
    if (k > 40000.0) k = 40000.0;
    double t = k / 100.0;

    double r, g, b;
    if (t <= 66.0) {
        r = 255.0;
        g = 99.4708025861 * log(t) - 161.1195681661;
        if (t <= 19.0) {
            b = 0.0;
        } else {
            b = 138.5177312231 * log(t - 10.0) - 305.0447927307;
        }
    } else {
        r = 329.698727446 * pow(t - 60.0, -0.1332047592);
        g = 288.1221695283 * pow(t - 60.0, -0.0755148492);
        b = 255.0;
    }

    *out_r = clamp01(r / 255.0);
    *out_g = clamp01(g / 255.0);
    *out_b = clamp01(b / 255.0);
    return PRA_DIURNAL_ERR_OK;
}

int32_t pra_diurnal_evaluate_lighting(int32_t hour_24,
                                      int32_t minute,
                                      int32_t day_of_year,
                                      double latitude_deg,
                                      int32_t weather_kind,
                                      PraLightingState *out_light) {
    if (!out_light) {
        return PRA_DIURNAL_ERR_INVALID_ARG;
    }
    memset(out_light, 0, sizeof(*out_light));

    double solar_hour = (double)hour_24 + (double)minute / 60.0;
    PraSolarPosition sun = {0};
    pra_diurnal_compute_solar_position(day_of_year, solar_hour, latitude_deg, &sun);

    double weather_trans = 1.0;
    if (weather_kind == PRA_WEATHER_OVERCAST)     weather_trans = 0.62;
    else if (weather_kind == PRA_WEATHER_LIGHT_RAIN) weather_trans = 0.50;
    else if (weather_kind == PRA_WEATHER_HEAVY_RAIN) weather_trans = 0.34;
    else if (weather_kind == PRA_WEATHER_MORNING_MIST) weather_trans = 0.72;

    double day_frac = clamp01((sun.elevation_deg + 6.0) / 36.0);
    double sun_int = (sun.elevation_deg > 0.0) ? clamp01(sin(sun.elevation_deg * PRA_DEG2RAD)) * weather_trans : 0.0;
    double ambient = 0.14 + 0.76 * day_frac * (0.45 + 0.55 * weather_trans);

    double kelvin = 2700.0 + 3800.0 * clamp01(sun.elevation_deg / 45.0);
    int32_t night_active = pra_diurnal_is_storybook_night_mode(hour_24, minute);
    double blue_atten = 1.0;
    if (night_active) {
        /* Wellness warm shift to reduce circadian blue-light emission */
        if (kelvin > 2900.0) {
            kelvin = 2900.0;
        }
        blue_atten = 0.42;
    }

    double r = 1.0, g = 1.0, b = 1.0;
    pra_diurnal_kelvin_to_rgb(kelvin, &r, &g, &b);
    b *= blue_atten;

    out_light->ambient_luminance = clamp01(ambient);
    out_light->sun_intensity = sun_int;
    out_light->color_temp_kelvin = kelvin;
    out_light->rgb_r = r;
    out_light->rgb_g = g;
    out_light->rgb_b = b;
    out_light->blue_light_attenuation = blue_atten;
    out_light->storybook_night_mode_active = night_active;
    return PRA_DIURNAL_ERR_OK;
}

int32_t pra_diurnal_step_surface_wetness(PraSurfaceWetnessState *state,
                                         int32_t weather_kind,
                                         int32_t is_outdoor,
                                         double base_friction,
                                         double dt_sec) {
    if (!state || !(dt_sec >= 0.0)) {
        return PRA_DIURNAL_ERR_INVALID_ARG;
    }
    double target = 0.0;
    double rate = 0.08;
    if (is_outdoor) {
        if (weather_kind == PRA_WEATHER_LIGHT_RAIN) {
            target = 0.65;
            rate = 0.20;
        } else if (weather_kind == PRA_WEATHER_HEAVY_RAIN) {
            target = 1.0;
            rate = 0.45;
        } else if (weather_kind == PRA_WEATHER_MORNING_MIST) {
            target = 0.28;
            rate = 0.10;
        }
    }
    double alpha = 1.0 - exp(-rate * dt_sec);
    state->wetness = clamp01(state->wetness + (target - state->wetness) * alpha);

    /* Wet surfaces reduce traction modestly and add ~2.4 dB high-frequency acoustic splash damping */
    double safe_fric = (base_friction > 0.05) ? base_friction : 0.70;
    state->effective_friction = safe_fric * (1.0 - 0.24 * state->wetness);
    state->acoustic_damping_db = 2.4 * state->wetness;
    return PRA_DIURNAL_ERR_OK;
}

double pra_diurnal_fog_factor(double distance_ft,
                              double density_per_ft,
                              int32_t use_squared_exp) {
    if (distance_ft <= 0.0 || density_per_ft <= 0.0) {
        return 1.0;
    }
    double x = distance_ft * density_per_ft;
    double vis = use_squared_exp ? exp(-(x * x)) : exp(-x);
    return clamp01(vis);
}
