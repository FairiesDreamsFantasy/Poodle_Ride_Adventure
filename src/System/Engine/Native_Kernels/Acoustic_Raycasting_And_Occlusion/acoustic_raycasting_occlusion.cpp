/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file acoustic_raycasting_occlusion.cpp
 * @brief C++20 wrapper for acoustic wall occlusion & mirror early reflections.
 */

#include "acoustic_raycasting_occlusion.hpp"

namespace pra::engine::acoustics {

void AcousticRayScene::add_wall(double x0, double y0, double x1, double y1, std::uint8_t material, double absorption) {
    walls_.push_back(PraAcousticWall{x0, y0, x1, y1, material, absorption});
}

PraOcclusionResult AcousticRayScene::trace_occlusion(double src_x, double src_y, double lst_x, double lst_y) const noexcept {
    PraOcclusionResult out{};
    pra_acray_evaluate_occlusion(walls_.empty() ? nullptr : walls_.data(), walls_.size(), src_x, src_y, lst_x, lst_y, &out);
    return out;
}

std::vector<PraEarlyReflection> AcousticRayScene::compute_early_reflections(
    double src_x, double src_y, double lst_x, double lst_y) const {
    std::vector<PraEarlyReflection> reflections;
    for (const auto &w : walls_) {
        PraEarlyReflection ref{};
        if (pra_acray_image_source_reflection(&w, src_x, src_y, lst_x, lst_y, &ref) == PRA_ACRAY_ERR_OK && ref.valid) {
            reflections.push_back(ref);
        }
    }
    return reflections;
}

PraDynamicEchoProfile AcousticRayScene::resolve_echo(std::uint32_t poodle_id, std::uint32_t area_kind) noexcept {
    PraDynamicEchoProfile out{};
    pra_acray_resolve_poodle_echo(poodle_id, area_kind, &out);
    return out;
}

} // namespace pra::engine::acoustics
