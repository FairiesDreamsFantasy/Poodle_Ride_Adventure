// SPDX-License-Identifier: GPL-3.0-or-later
#include "archway_span_keystone_physics.hpp"

namespace poodleride::building_blocks::archwaykeystone {

EvaluationResult Kernel::evaluate(double span_ft, double rise_ft, double crown_load_kn) noexcept {
    const PraBbArchState raw = ::pra_bb_arch_eval(span_ft, rise_ft, crown_load_kn);
    return EvaluationResult{
        raw.thrust_kn,
        raw.keystone_compressive_mpa,
        raw.clear_opening_ok,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_arch_verify_invariants();
}

} // namespace poodleride::building_blocks::archwaykeystone
