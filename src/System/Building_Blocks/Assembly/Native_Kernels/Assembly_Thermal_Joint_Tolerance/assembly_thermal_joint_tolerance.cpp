// SPDX-License-Identifier: GPL-3.0-or-later
#include "assembly_thermal_joint_tolerance.hpp"

namespace poodleride::building_blocks::thermaljointkernel {

EvaluationResult Kernel::evaluate(double span_ft, double delta_temp_f, double joint_spacing_ft) noexcept {
    const PraBbAsmtState raw = ::pra_bb_asmt_eval(span_ft, delta_temp_f, joint_spacing_ft);
    return EvaluationResult{
        raw.thermal_strain_mm,
        raw.gap_margin_ratio,
        raw.joint_within_tolerance,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_asmt_verify_invariants();
}

} // namespace poodleride::building_blocks::thermaljointkernel
