// SPDX-License-Identifier: GPL-3.0-or-later
//! inventory_economy_ledger.rs — Rust stackable inventory & double-entry coin ledger

const FNV_OFFSET_64: u64 = 14695981039346656037;
const FNV_PRIME_64: u64 = 1099511628211;
pub const MAX_SLOTS: usize = 64;

fn fnv64_mix(mut h: u64, v: u64) -> u64 {
    for b in v.to_le_bytes() {
        h ^= b as u64;
        h = h.wrapping_mul(FNV_PRIME_64);
    }
    h
}

#[derive(Debug, Clone, Copy, Default)]
pub struct InventorySlot {
    pub item_id: u32,
    pub category: u16,
    pub quantity: u16,
    pub max_stack: u16,
    pub unit_weight_grams: u32,
    pub locked: bool,
}

#[derive(Debug, Clone, Copy)]
pub struct ItemSpec {
    pub item_id: u32,
    pub category: u16,
    pub max_stack: u16,
    pub unit_weight_grams: u32,
    pub non_droppable: bool,
}

pub struct InventoryContainer {
    pub slots: [InventorySlot; MAX_SLOTS],
    pub max_weight_grams: u32,
    pub total_weight_grams: u64,
    pub used_slots: u32,
}

impl InventoryContainer {
    pub fn new(max_weight_grams: u32) -> Self {
        Self {
            slots: [InventorySlot::default(); MAX_SLOTS],
            max_weight_grams: max_weight_grams.max(1),
            total_weight_grams: 0,
            used_slots: 0,
        }
    }

    pub fn add_item(&mut self, spec: ItemSpec, qty: u16) -> u16 {
        if spec.item_id == 0 || spec.max_stack == 0 || qty == 0 {
            return 0;
        }
        let (mut rem, mut added) = (qty, 0u16);
        for s in &mut self.slots {
            if rem == 0 { break; }
            if s.item_id == spec.item_id && s.quantity < s.max_stack {
                let take = rem.min(s.max_stack - s.quantity);
                s.quantity += take;
                rem -= take;
                added += take;
            }
        }
        for s in &mut self.slots {
            if rem == 0 { break; }
            if s.item_id == 0 {
                let take = rem.min(spec.max_stack);
                *s = InventorySlot {
                    item_id: spec.item_id,
                    category: spec.category,
                    quantity: take,
                    max_stack: spec.max_stack,
                    unit_weight_grams: spec.unit_weight_grams,
                    locked: spec.non_droppable,
                };
                rem -= take;
                added += take;
            }
        }
        self.recalculate();
        added
    }

    pub fn remove_item(&mut self, item_id: u32, qty: u16) -> bool {
        let avail: u32 = self.slots.iter()
            .filter(|s| s.item_id == item_id && !s.locked)
            .map(|s| s.quantity as u32)
            .sum();
        if avail < qty as u32 {
            return false;
        }
        let mut rem = qty;
        for s in self.slots.iter_mut().rev() {
            if rem == 0 { break; }
            if s.item_id == item_id && !s.locked {
                let drop = s.quantity.min(rem);
                s.quantity -= drop;
                rem -= drop;
                if s.quantity == 0 { *s = InventorySlot::default(); }
            }
        }
        self.recalculate();
        true
    }

    fn recalculate(&mut self) {
        self.used_slots = 0;
        self.total_weight_grams = 0;
        for s in &self.slots {
            if s.item_id != 0 && s.quantity > 0 {
                self.used_slots += 1;
                self.total_weight_grams += s.quantity as u64 * s.unit_weight_grams as u64;
            }
        }
    }
}

pub struct EconomyLedger {
    starting_coins: i64,
    pub balance_coins: i64,
    pub lifetime_earned: i64,
    pub lifetime_spent: i64,
    next_tx_id: u64,
    pub rolling_digest: u64,
}

impl EconomyLedger {
    pub fn new(starting_coins: i64) -> Self {
        let s = starting_coins.max(0);
        Self {
            starting_coins: s,
            balance_coins: s,
            lifetime_earned: 0,
            lifetime_spent: 0,
            next_tx_id: 1,
            rolling_digest: fnv64_mix(FNV_OFFSET_64, s as u64),
        }
    }

    pub fn credit(&mut self, amount: i64, reason: u32, item_id: u32) -> bool {
        if amount <= 0 { return false; }
        let Some(nb) = self.balance_coins.checked_add(amount) else { return false; };
        let Some(ne) = self.lifetime_earned.checked_add(amount) else { return false; };
        self.balance_coins = nb;
        self.lifetime_earned = ne;
        self.record(amount, reason, item_id);
        true
    }

    pub fn debit(&mut self, amount: i64, reason: u32, item_id: u32) -> bool {
        if amount <= 0 || self.balance_coins < amount { return false; }
        let Some(ns) = self.lifetime_spent.checked_add(amount) else { return false; };
        self.balance_coins -= amount;
        self.lifetime_spent = ns;
        self.record(-amount, reason, item_id);
        true
    }

    pub fn verify_invariant(&self) -> bool {
        self.balance_coins >= 0 && self.balance_coins == self.starting_coins + self.lifetime_earned - self.lifetime_spent
    }

    fn record(&mut self, delta: i64, reason: u32, item_id: u32) {
        let mut d = fnv64_mix(self.rolling_digest, self.next_tx_id);
        self.next_tx_id += 1;
        d = fnv64_mix(d, delta as u64);
        d = fnv64_mix(d, self.balance_coins as u64);
        self.rolling_digest = fnv64_mix(d, ((reason as u64) << 32) | (item_id as u64));
    }
}
