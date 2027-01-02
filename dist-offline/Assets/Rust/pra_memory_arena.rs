//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub struct BumpArena {
    capacity: usize,
    offset: usize,
}

impl BumpArena {
    pub const fn new(capacity: usize) -> Self {
        Self { capacity, offset: 0 }
    }

    pub fn alloc_aligned(&mut self, bytes: usize, align: usize) -> Option<usize> {
        let mask = align.saturating_sub(1);
        let aligned = (self.offset + mask) & !mask;
        let next = aligned.checked_add(bytes)?;
        if next > self.capacity {
            return None;
        }
        self.offset = next;
        Some(aligned)
    }

    pub fn remaining(&self) -> usize {
        self.capacity.saturating_sub(self.offset)
    }
}
