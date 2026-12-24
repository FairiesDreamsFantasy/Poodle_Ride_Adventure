/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_FUR_LIGHTING_HPP
#define PRA_PDL_FUR_LIGHTING_HPP

#include "fur_lighting.h"

namespace pra::poodles::shading {

class FurMicroShader final {
public:
    explicit FurMicroShader(uint32_t crafted_index = 0u) noexcept;
    [[nodiscard]] PraPdlFurSample Evaluate(
        PraPdlVec3 pos,
        PraPdlVec3 normal,
        PraPdlVec3 tangent,
        PraPdlVec3 view_dir,
        PraPdlVec3 light_dir
    ) const noexcept;
    [[nodiscard]] const PraPdlFurShaderSpec &Spec() const noexcept { return spec_; }

private:
    PraPdlFurShaderSpec spec_{};
};

} // namespace pra::poodles::shading

#endif /* PRA_PDL_FUR_LIGHTING_HPP */
