/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "rider_render_pipeline.hpp"

namespace pra::riders::render {

PraRdrProjectedPixelPoint RiderRenderMath::projectAndPixelate(
    const PraRdrRenderProjectionInput& input
) noexcept {
    return pra_rdr_render_project_and_pixelate(&input);
}

double RiderRenderMath::polygonSignedArea(const std::vector<PraRdrVec2>& vertices) noexcept {
    if (vertices.size() < 3) return 0.0;
    return pra_rdr_render_polygon_signed_area(
        vertices.data(),
        static_cast<int32_t>(vertices.size())
    );
}

bool RiderRenderMath::isCounterClockwise(const std::vector<PraRdrVec2>& vertices) noexcept {
    if (vertices.size() < 3) return false;
    return pra_rdr_render_is_ccw_winding(
        vertices.data(),
        static_cast<int32_t>(vertices.size())
    );
}

double RiderRenderMath::blendLimbAngleDeg(
    double baseDeg,
    double strideAmpDeg,
    double phaseRad,
    double lean01
) noexcept {
    return pra_rdr_render_blend_limb_angle_deg(baseDeg, strideAmpDeg, phaseRad, lean01);
}

PraRdrPhilipGeometrySpec RiderRenderMath::getPreservedPhilipSpec() noexcept {
    return pra_rdr_render_get_philip_preserved_spec();
}

} // namespace pra::riders::render
