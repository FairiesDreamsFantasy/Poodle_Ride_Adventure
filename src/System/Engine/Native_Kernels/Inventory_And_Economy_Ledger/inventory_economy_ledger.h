/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file inventory_economy_ledger.h
 * @brief Deterministic 64-slot inventory container, atomic stack operations,
 *        double-entry 64-bit economy ledger with rolling FNV-1a audit digest,
 *        and poodle care/grooming buff solver.
 */

#ifndef PRA_ENGINE_INVENTORY_ECONOMY_LEDGER_H
#define PRA_ENGINE_INVENTORY_ECONOMY_LEDGER_H

#include <stdint.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_INV_MAX_SLOTS       64
#define PRA_INV_MAX_HISTORY     64

#define PRA_ITEM_CAT_NONE       0u
#define PRA_ITEM_CAT_TREAT      1u
#define PRA_ITEM_CAT_GROOMING   2u
#define PRA_ITEM_CAT_RIBBON     3u
#define PRA_ITEM_CAT_KEY_ITEM   4u
#define PRA_ITEM_CAT_STORYBOOK  5u
#define PRA_ITEM_CAT_TEA_SET    6u

#define PRA_INV_ERR_OK              0
#define PRA_INV_ERR_INVALID_ARG     (-1)
#define PRA_INV_ERR_OUT_OF_RANGE    (-2)
#define PRA_INV_ERR_INSUFFICIENT    (-3)
#define PRA_INV_ERR_NO_SPACE        (-4)
#define PRA_INV_ERR_OVERFLOW        (-5)
#define PRA_INV_ERR_LOCKED_KEY_ITEM (-6)

typedef struct PraItemSpec {
    uint32_t item_id;
    uint16_t category;
    uint16_t max_stack;
    uint32_t unit_weight_grams;
    int64_t  unit_value_coins;
    double   stamina_restore;
    double   happiness_bonus;
    uint8_t  non_droppable;
} PraItemSpec;

typedef struct PraInventorySlot {
    uint32_t item_id;
    uint16_t category;
    uint16_t quantity;
    uint16_t max_stack;
    uint32_t unit_weight_grams;
    uint8_t  locked;
} PraInventorySlot;

typedef struct PraInventoryContainer {
    PraInventorySlot slots[PRA_INV_MAX_SLOTS];
    uint32_t         max_weight_grams;
    uint32_t         used_slots;
    uint64_t         total_weight_grams;
    uint32_t         selected_slot;
} PraInventoryContainer;

typedef struct PraLedgerEntry {
    uint64_t tx_id;
    int64_t  delta_coins;
    int64_t  balance_after;
    uint32_t reason_code;
    uint32_t item_id;
    uint64_t rolling_digest;
} PraLedgerEntry;

typedef struct PraEconomyLedger {
    int64_t        balance_coins;
    int64_t        lifetime_earned;
    int64_t        lifetime_spent;
    uint64_t       next_tx_id;
    uint64_t       rolling_digest;
    PraLedgerEntry history[PRA_INV_MAX_HISTORY];
    uint32_t       history_head;
    uint32_t       history_count;
} PraEconomyLedger;

typedef struct PraCareBuffSummary {
    double stamina_regen_mult;
    double coat_sheen_bonus;
    double happiness_index;
    double encumbrance_ratio;
    int32_t overencumbered;
} PraCareBuffSummary;

int32_t pra_inv_init(PraInventoryContainer *inv, uint32_t max_weight_grams);
int32_t pra_inv_add_item(PraInventoryContainer *inv, const PraItemSpec *spec, uint16_t qty, uint16_t *out_added);
int32_t pra_inv_remove_item(PraInventoryContainer *inv, uint32_t item_id, uint16_t qty);
uint32_t pra_inv_count_item(const PraInventoryContainer *inv, uint32_t item_id);
int32_t pra_inv_swap_slots(PraInventoryContainer *inv, uint32_t slot_a, uint32_t slot_b);
int32_t pra_inv_compact(PraInventoryContainer *inv);
int32_t pra_inv_recalculate_metrics(PraInventoryContainer *inv);

int32_t pra_ledger_init(PraEconomyLedger *ledger, int64_t starting_coins);
int32_t pra_ledger_credit(PraEconomyLedger *ledger, int64_t amount, uint32_t reason_code, uint32_t item_id);
int32_t pra_ledger_debit(PraEconomyLedger *ledger, int64_t amount, uint32_t reason_code, uint32_t item_id);
int32_t pra_ledger_verify_invariant(const PraEconomyLedger *ledger, int64_t starting_coins);

int32_t pra_care_evaluate_buffs(const PraInventoryContainer *inv,
                                double base_happiness,
                                double grooming_freshness,
                                PraCareBuffSummary *out_summary);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_INVENTORY_ECONOMY_LEDGER_H */
