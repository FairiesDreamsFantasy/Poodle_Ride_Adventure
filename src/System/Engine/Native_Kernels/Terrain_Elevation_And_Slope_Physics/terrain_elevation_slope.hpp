/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file terrain_elevation_slope.hpp
 * @brief C++20 heightfield sampler, slope kinematics, and 19.5-ft Sky Ramp solver.
 */

#ifndef PRA_ENGINE_TERRAIN_ELEVATION_SLOPE_HPP
#define PRA_ENGINE_TERRAIN_ELEVATION_SLOPE_HPP

#include <cstdint>
#include "terrain_elevation_slope.h"

namespace pra::engine::terrain {

class HeightfieldSurface {
public:
    HeightfieldSurface(std::int32_t cols, std::int32_t rows,
                       double cell_size_ft = 8.0,
                       double origin_x_ft = 0.0, double origin_y_ft = 0.0) noexcept;

    bool set_height(std::int32_t cx, std::int32_t cy, double z_ft) noexcept;
    double height_at_grid(std::int32_t cx, std::int32_t cy) const noexcept;
    PraTerrainSample sample(double wx_ft, double wy_ft) const noexcept;
    PraSlopeKinematics evaluate_slope(double wx_ft, double wy_ft, double dir_x, double dir_y) const noexcept;

    static PraSkyRampQuery query_sky_ramp(const PraSkyRampSpec &spec, double wx_ft, double wy_ft) noexcept;

private:
    PraHeightfield hf_{};
};

} // namespace pra::engine::terrain

#endif /* PRA_ENGINE_TERRAIN_ELEVATION_SLOPE_HPP */
