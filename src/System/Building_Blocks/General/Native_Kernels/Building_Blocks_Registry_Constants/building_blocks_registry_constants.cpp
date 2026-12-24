// SPDX-License-Identifier: GPL-3.0-or-later
#include "building_blocks_registry_constants.hpp"

namespace poodleride::building_blocks::blocksregistrykernel {

EvaluationResult Kernel::evaluate(double width_ft, double height_ft, double depth_ft) noexcept {
    const PraBbGenState raw = ::pra_bb_gen_eval(width_ft, height_ft, depth_ft);
    return EvaluationResult{
        raw.volume_ft3,
        raw.surface_area_ft2,
        raw.dimensions_valid,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_gen_verify_invariants();
}

} // namespace poodleride::building_blocks::blocksregistrykernel
