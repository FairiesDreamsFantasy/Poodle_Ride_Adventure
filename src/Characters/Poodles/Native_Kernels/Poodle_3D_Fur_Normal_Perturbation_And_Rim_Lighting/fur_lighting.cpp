/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "fur_lighting.hpp"

namespace pra::poodles::shading {

FurMicroShader::FurMicroShader(uint32_t crafted_index) noexcept
    : spec_(pra_pdl_fur_spec_for_poodle(crafted_index)) {}

PraPdlFurSample FurMicroShader::Evaluate(
    PraPdlVec3 pos,
    PraPdlVec3 normal,
    PraPdlVec3 tangent,
    PraPdlVec3 view_dir,
    PraPdlVec3 light_dir
) const noexcept {
    return pra_pdl_fur_evaluate(&spec_, pos, normal, tangent, view_dir, light_dir);
}

} // namespace pra::poodles::shading
