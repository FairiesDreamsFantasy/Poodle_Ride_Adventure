/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_RDR_RENDER_PIPELINE_HPP
#define PRA_RDR_RENDER_PIPELINE_HPP

#include "rider_render_pipeline.h"
#include <vector>

namespace pra::riders::render {

class RiderRenderMath final {
public:
    static PraRdrProjectedPixelPoint projectAndPixelate(
        const PraRdrRenderProjectionInput& input
    ) noexcept;

    static double polygonSignedArea(const std::vector<PraRdrVec2>& vertices) noexcept;

    static bool isCounterClockwise(const std::vector<PraRdrVec2>& vertices) noexcept;

    static double blendLimbAngleDeg(
        double baseDeg,
        double strideAmpDeg,
        double phaseRad,
        double lean01
    ) noexcept;

    static PraRdrPhilipGeometrySpec getPreservedPhilipSpec() noexcept;
};

} // namespace pra::riders::render

#endif // PRA_RDR_RENDER_PIPELINE_HPP
