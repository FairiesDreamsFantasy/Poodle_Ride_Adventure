/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "active3d_raymarch.hpp"

namespace pra::poodles::active3d {

EllipsoidRaymarcher::EllipsoidRaymarcher(const PraPdlAnatomyAssembly &assembly) noexcept
    : assembly_(assembly) {}

PraPdlRayHit EllipsoidRaymarcher::Trace(PraPdlSdfVec3 origin, PraPdlSdfVec3 dir, PraPdlSdfVec3 light_dir) const noexcept {
    return pra_pdl_ray_march(origin, dir, light_dir, &assembly_);
}

double EllipsoidRaymarcher::EvalSdf(PraPdlSdfVec3 p) const noexcept {
    return pra_pdl_ray_sd_anatomy(p, &assembly_);
}

} // namespace pra::poodles::active3d
