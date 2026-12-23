/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file hardware_virt_boot_verifier.cpp
 * @brief C++20 wrapper for scientific boot sequence and Zero-Fallback audit.
 */

#include "hardware_virt_boot_verifier.hpp"

namespace pra::engine::boot {

bool ScientificBootVerifier::execute_boot(const PraHardwareProfile &hw, PraVirtualizationBudget &out_budget) noexcept {
    return pra_boot_execute_scientific_sequence(&hw, &out_budget) == PRA_BOOT_ERR_OK;
}

std::optional<PraDisambiguationRecord> ScientificBootVerifier::disambiguate(std::uint32_t character_id) noexcept {
    PraDisambiguationRecord rec{};
    if (pra_boot_disambiguate_character(character_id, &rec) == PRA_BOOT_ERR_OK) {
        return rec;
    }
    return std::nullopt;
}

bool ScientificBootVerifier::audit_zero_fallback() noexcept {
    return pra_boot_verify_zero_fallback_audit() != 0;
}

double ScientificBootVerifier::estimate_canvas_ram_mb(double w, double h, double dpr, std::uint32_t buffers) noexcept {
    return pra_boot_estimate_canvas_ram_mb(w, h, dpr, buffers);
}

} // namespace pra::engine::boot
