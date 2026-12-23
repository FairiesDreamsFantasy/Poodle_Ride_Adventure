/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file weather_lighting_diurnal.cpp
 * @brief C++20 implementation wrapping solar ephemeris and Storybook wellness lighting.
 */

#include "weather_lighting_diurnal.hpp"

namespace pra::engine::environment {

DiurnalEnvironmentEngine::DiurnalEnvironmentEngine(std::int32_t day_of_year, double latitude_deg) noexcept
    : day_of_year_(day_of_year), latitude_deg_(latitude_deg) {}

bool DiurnalEnvironmentEngine::is_storybook_night_mode(std::int32_t hour_24, std::int32_t minute) noexcept {
    return pra_diurnal_is_storybook_night_mode(hour_24, minute) != 0;
}

PraSolarPosition DiurnalEnvironmentEngine::solar_position(double local_solar_hour) const noexcept {
    PraSolarPosition pos{};
    pra_diurnal_compute_solar_position(day_of_year_, local_solar_hour, latitude_deg_, &pos);
    return pos;
}

PraLightingState DiurnalEnvironmentEngine::evaluate_lighting(std::int32_t hour_24,
                                                             std::int32_t minute,
                                                             WeatherKind weather) const noexcept {
    PraLightingState st{};
    pra_diurnal_evaluate_lighting(hour_24, minute, day_of_year_, latitude_deg_, static_cast<std::int32_t>(weather), &st);
    return st;
}

void DiurnalEnvironmentEngine::step_wetness(WeatherKind weather,
                                            bool is_outdoor,
                                            double base_friction,
                                            double dt_sec) noexcept {
    pra_diurnal_step_surface_wetness(
        &wetness_,
        static_cast<std::int32_t>(weather),
        is_outdoor ? 1 : 0,
        base_friction,
        dt_sec
    );
}

double DiurnalEnvironmentEngine::visibility_factor(double distance_ft,
                                                   double density_per_ft,
                                                   bool squared_exp) noexcept {
    return pra_diurnal_fog_factor(distance_ft, density_per_ft, squared_exp ? 1 : 0);
}

} // namespace pra::engine::environment
