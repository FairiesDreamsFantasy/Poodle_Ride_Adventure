/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file inventory_economy_ledger.cpp
 * @brief C++20 implementation wrapping inventory slots & double-entry ledger.
 */

#include "inventory_economy_ledger.hpp"

namespace pra::engine::economy {

InventoryContainer::InventoryContainer(std::uint32_t max_weight_grams) noexcept {
    pra_inv_init(&container_, max_weight_grams > 0u ? max_weight_grams : 12000u);
}

std::uint16_t InventoryContainer::add_item(const PraItemSpec &spec, std::uint16_t qty) noexcept {
    std::uint16_t added = 0u;
    pra_inv_add_item(&container_, &spec, qty, &added);
    return added;
}

bool InventoryContainer::remove_item(std::uint32_t item_id, std::uint16_t qty) noexcept {
    return pra_inv_remove_item(&container_, item_id, qty) == PRA_INV_ERR_OK;
}

std::uint32_t InventoryContainer::count_item(std::uint32_t item_id) const noexcept {
    return pra_inv_count_item(&container_, item_id);
}

bool InventoryContainer::swap_slots(std::uint32_t a, std::uint32_t b) noexcept {
    return pra_inv_swap_slots(&container_, a, b) == PRA_INV_ERR_OK;
}

void InventoryContainer::compact() noexcept {
    pra_inv_compact(&container_);
}

PraCareBuffSummary InventoryContainer::evaluate_care_buffs(double base_happiness,
                                                           double grooming_freshness) const noexcept {
    PraCareBuffSummary out{};
    pra_care_evaluate_buffs(&container_, base_happiness, grooming_freshness, &out);
    return out;
}

EconomyLedger::EconomyLedger(std::int64_t starting_coins) noexcept
    : starting_coins_(starting_coins >= 0 ? starting_coins : 0) {
    pra_ledger_init(&ledger_, starting_coins_);
}

bool EconomyLedger::credit(std::int64_t amount, std::uint32_t reason_code, std::uint32_t item_id) noexcept {
    return pra_ledger_credit(&ledger_, amount, reason_code, item_id) == PRA_INV_ERR_OK;
}

bool EconomyLedger::debit(std::int64_t amount, std::uint32_t reason_code, std::uint32_t item_id) noexcept {
    return pra_ledger_debit(&ledger_, amount, reason_code, item_id) == PRA_INV_ERR_OK;
}

bool EconomyLedger::verify_invariant() const noexcept {
    return pra_ledger_verify_invariant(&ledger_, starting_coins_) != 0;
}

} // namespace pra::engine::economy
