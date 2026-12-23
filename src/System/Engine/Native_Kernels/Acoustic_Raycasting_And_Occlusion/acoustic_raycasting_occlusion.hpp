/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file acoustic_raycasting_occlusion.hpp
 * @brief C++20 acoustic raycaster, image-source early reflections, and dynamic echo scaler.
 */

#ifndef PRA_ENGINE_ACOUSTIC_RAYCASTING_OCCLUSION_HPP
#define PRA_ENGINE_ACOUSTIC_RAYCASTING_OCCLUSION_HPP

#include <cstdint>
#include <vector>
#include "acoustic_raycasting_occlusion.h"

namespace pra::engine::acoustics {

class AcousticRayScene {
public:
    void clear() noexcept { walls_.clear(); }
    void add_wall(double x0, double y0, double x1, double y1, std::uint8_t material, double absorption = 0.18);

    PraOcclusionResult trace_occlusion(double src_x, double src_y, double lst_x, double lst_y) const noexcept;
    std::vector<PraEarlyReflection> compute_early_reflections(double src_x, double src_y, double lst_x, double lst_y) const;

    static PraDynamicEchoProfile resolve_echo(std::uint32_t poodle_id, std::uint32_t area_kind) noexcept;

private:
    std::vector<PraAcousticWall> walls_{};
};

} // namespace pra::engine::acoustics

#endif /* PRA_ENGINE_ACOUSTIC_RAYCASTING_OCCLUSION_HPP */
