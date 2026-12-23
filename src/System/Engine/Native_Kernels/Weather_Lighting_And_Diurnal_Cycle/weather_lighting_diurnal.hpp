/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file weather_lighting_diurnal.hpp
 * @brief C++20 diurnal lighting, solar ephemeris, and weather wetness engine.
 */

#ifndef PRA_ENGINE_WEATHER_LIGHTING_DIURNAL_HPP
#define PRA_ENGINE_WEATHER_LIGHTING_DIURNAL_HPP

#include <cstdint>
#include "weather_lighting_diurnal.h"

namespace pra::engine::environment {

enum class WeatherKind : std::int32_t {
    Clear       = PRA_WEATHER_CLEAR,
    Overcast    = PRA_WEATHER_OVERCAST,
    LightRain   = PRA_WEATHER_LIGHT_RAIN,
    HeavyRain   = PRA_WEATHER_HEAVY_RAIN,
    MorningMist = PRA_WEATHER_MORNING_MIST
};

class DiurnalEnvironmentEngine {
public:
    DiurnalEnvironmentEngine(std::int32_t day_of_year = 172, double latitude_deg = 18.0) noexcept;

    static bool is_storybook_night_mode(std::int32_t hour_24, std::int32_t minute) noexcept;
    PraSolarPosition solar_position(double local_solar_hour) const noexcept;
    PraLightingState evaluate_lighting(std::int32_t hour_24, std::int32_t minute, WeatherKind weather) const noexcept;

    void step_wetness(WeatherKind weather, bool is_outdoor, double base_friction, double dt_sec) noexcept;
    const PraSurfaceWetnessState &wetness_state() const noexcept { return wetness_; }

    static double visibility_factor(double distance_ft, double density_per_ft, bool squared_exp = true) noexcept;

private:
    std::int32_t day_of_year_{172};
    double latitude_deg_{18.0};
    PraSurfaceWetnessState wetness_{};
};

} // namespace pra::engine::environment

#endif /* PRA_ENGINE_WEATHER_LIGHTING_DIURNAL_HPP */
