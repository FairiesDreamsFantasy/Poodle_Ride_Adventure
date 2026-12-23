/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_ACTIVE3D_RAYMARCH_HPP
#define PRA_PDL_ACTIVE3D_RAYMARCH_HPP

#include "active3d_raymarch.h"

namespace pra::poodles::active3d {

class EllipsoidRaymarcher final {
public:
    explicit EllipsoidRaymarcher(const PraPdlAnatomyAssembly &assembly) noexcept;
    [[nodiscard]] PraPdlRayHit Trace(PraPdlSdfVec3 origin, PraPdlSdfVec3 dir, PraPdlSdfVec3 light_dir) const noexcept;
    [[nodiscard]] double EvalSdf(PraPdlSdfVec3 p) const noexcept;

private:
    PraPdlAnatomyAssembly assembly_{};
};

} // namespace pra::poodles::active3d

#endif /* PRA_PDL_ACTIVE3D_RAYMARCH_HPP */
