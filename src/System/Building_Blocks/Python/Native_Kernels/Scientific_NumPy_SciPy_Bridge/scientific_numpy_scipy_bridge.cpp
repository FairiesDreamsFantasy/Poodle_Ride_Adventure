// SPDX-License-Identifier: GPL-3.0-or-later
#include "scientific_numpy_scipy_bridge.hpp"

namespace poodleride::building_blocks::pyscipybridgekernel {

EvaluationResult Kernel::evaluate(double k11, double k12, double k22) noexcept {
    const PraBbPybState raw = ::pra_bb_pyb_eval(k11, k12, k22);
    return EvaluationResult{
        raw.det_value,
        raw.frobenius_norm,
        raw.spd_invertible,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_pyb_verify_invariants();
}

} // namespace poodleride::building_blocks::pyscipybridgekernel
