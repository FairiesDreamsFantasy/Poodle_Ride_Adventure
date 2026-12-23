/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file terrain_elevation_slope.cpp
 * @brief C++20 wrapper for bilinear heightfield and Sky Ramp physics.
 */

#include "terrain_elevation_slope.hpp"
#include <algorithm>

namespace pra::engine::terrain {

HeightfieldSurface::HeightfieldSurface(std::int32_t cols, std::int32_t rows,
                                       double cell_size_ft,
                                       double origin_x_ft, double origin_y_ft) noexcept {
    pra_terrain_init(&hf_,
                     std::clamp(cols, 2, PRA_TERRAIN_MAX_DIM),
                     std::clamp(rows, 2, PRA_TERRAIN_MAX_DIM),
                     cell_size_ft > 1.0e-6 ? cell_size_ft : 8.0,
                     origin_x_ft, origin_y_ft);
}

bool HeightfieldSurface::set_height(std::int32_t cx, std::int32_t cy, double z_ft) noexcept {
    return pra_terrain_set_height(&hf_, cx, cy, z_ft) == PRA_TERRAIN_ERR_OK;
}

double HeightfieldSurface::height_at_grid(std::int32_t cx, std::int32_t cy) const noexcept {
    return pra_terrain_get_height(&hf_, cx, cy);
}

PraTerrainSample HeightfieldSurface::sample(double wx_ft, double wy_ft) const noexcept {
    PraTerrainSample s{};
    pra_terrain_sample(&hf_, wx_ft, wy_ft, &s);
    return s;
}

PraSlopeKinematics HeightfieldSurface::evaluate_slope(double wx_ft, double wy_ft, double dir_x, double dir_y) const noexcept {
    PraTerrainSample s = sample(wx_ft, wy_ft);
    PraSlopeKinematics k{};
    pra_terrain_slope_kinematics(&s, dir_x, dir_y, &k);
    return k;
}

PraSkyRampQuery HeightfieldSurface::query_sky_ramp(const PraSkyRampSpec &spec, double wx_ft, double wy_ft) noexcept {
    PraSkyRampQuery q{};
    pra_terrain_query_sky_ramp(&spec, wx_ft, wy_ft, &q);
    return q;
}

} // namespace pra::engine::terrain
