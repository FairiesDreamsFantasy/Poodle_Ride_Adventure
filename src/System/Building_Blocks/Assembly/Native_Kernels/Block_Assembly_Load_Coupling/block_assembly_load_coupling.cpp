// SPDX-License-Identifier: GPL-3.0-or-later
#include "block_assembly_load_coupling.hpp"

namespace poodleride::building_blocks::blockassemblyload {

EvaluationResult Kernel::evaluate(double course_count, double block_mass_kg, double lateral_wind_kn) noexcept {
    const PraBbAsmState raw = ::pra_bb_asm_eval(course_count, block_mass_kg, lateral_wind_kn);
    return EvaluationResult{
        raw.axial_stress_kpa,
        raw.overturn_safety,
        raw.assembly_stable,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_asm_verify_invariants();
}

} // namespace poodleride::building_blocks::blockassemblyload
