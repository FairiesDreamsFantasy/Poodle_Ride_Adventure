// SPDX-License-Identifier: GPL-3.0-or-later

pub const MAX_QUEUE: usize = 32;
pub const HISTORY_SIZE: usize = 16;
pub const IPADOS_MIN_STAGGER_MS: f64 = 180.0;
pub const MIN_TOUCH_TARGET_PX: f64 = 44.0;

#[repr(u8)]
#[derive(Copy, Clone, Debug, Eq, PartialEq, Ord, PartialOrd)]
pub enum Politeness {
    Polite = 0,
    Assertive = 1,
    Emergency = 2,
}

#[repr(u8)]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum CompassSector {
    N = 0,
    NE = 1,
    E = 2,
    SE = 3,
    S = 4,
    SW = 5,
    W = 6,
    NW = 7,
}

impl CompassSector {
    pub fn from_u8(v: u8) -> Self {
        match v & 7 {
            0 => Self::N,
            1 => Self::NE,
            2 => Self::E,
            3 => Self::SE,
            4 => Self::S,
            5 => Self::SW,
            6 => Self::W,
            _ => Self::NW,
        }
    }
}

#[derive(Copy, Clone, Debug)]
pub struct Utterance {
    pub semantic_hash: u64,
    pub category_id: u32,
    pub politeness: Politeness,
    pub queued_at_ms: f64,
    pub estimated_duration_ms: f64,
    pub char_count: u16,
}

#[derive(Copy, Clone, Debug)]
pub struct ContrastAudit {
    pub ratio: f64,
    pub passes_aa_normal: bool,
    pub passes_aa_large: bool,
    pub passes_aaa_normal: bool,
}

#[derive(Copy, Clone, Debug, Default)]
struct HistoryEntry {
    hash: u64,
    spoken_ms: f64,
    valid: bool,
}

pub struct AriaScheduler {
    queue: Vec<Utterance>,
    history: [HistoryEntry; HISTORY_SIZE],
    hist_cursor: usize,
    cooldown_ms: f64,
    min_stagger_ms: f64,
    next_allowed_ms: f64,
    pub suppressed_duplicates: u32,
}

impl AriaScheduler {
    pub fn new(dedup_cooldown_ms: f64, min_stagger_ms: f64) -> Self {
        Self {
            queue: Vec::with_capacity(MAX_QUEUE),
            history: [HistoryEntry::default(); HISTORY_SIZE],
            hist_cursor: 0,
            cooldown_ms: if dedup_cooldown_ms.is_finite() && dedup_cooldown_ms >= 0.0 {
                dedup_cooldown_ms
            } else {
                1800.0
            },
            min_stagger_ms: if min_stagger_ms.is_finite() && min_stagger_ms >= IPADOS_MIN_STAGGER_MS {
                min_stagger_ms
            } else {
                IPADOS_MIN_STAGGER_MS
            },
            next_allowed_ms: 0.0,
            suppressed_duplicates: 0,
        }
    }

    fn is_duplicate(&self, hash: u64, now_ms: f64) -> bool {
        if self.history.iter().any(|h| h.valid && h.hash == hash && (now_ms - h.spoken_ms) < self.cooldown_ms) {
            return true;
        }
        self.queue.iter().any(|u| u.semantic_hash == hash)
    }

    pub fn enqueue(
        &mut self,
        semantic_hash: u64,
        category_id: u32,
        politeness: Politeness,
        now_ms: f64,
        est_duration_ms: f64,
        char_count: u16,
    ) -> bool {
        if !now_ms.is_finite() {
            return false;
        }
        if politeness != Politeness::Emergency && self.is_duplicate(semantic_hash, now_ms) {
            self.suppressed_duplicates += 1;
            return false;
        }
        if politeness == Politeness::Emergency {
            self.queue.clear();
        }
        if self.queue.len() >= MAX_QUEUE {
            let mut drop_idx = 0usize;
            for i in 1..self.queue.len() {
                if self.queue[i].politeness < self.queue[drop_idx].politeness {
                    drop_idx = i;
                }
            }
            if self.queue[drop_idx].politeness > politeness {
                return false;
            }
            self.queue.remove(drop_idx);
        }
        let item = Utterance {
            semantic_hash,
            category_id,
            politeness,
            queued_at_ms: now_ms,
            estimated_duration_ms: if est_duration_ms.is_finite() && est_duration_ms > 50.0 {
                est_duration_ms
            } else {
                450.0
            },
            char_count,
        };
        let mut pos = self.queue.len();
        while pos > 0 && self.queue[pos - 1].politeness < politeness {
            pos -= 1;
        }
        self.queue.insert(pos, item);
        true
    }

    pub fn poll_next(&mut self, now_ms: f64) -> Option<Utterance> {
        if self.queue.is_empty() || !now_ms.is_finite() {
            return None;
        }
        if self.queue[0].politeness != Politeness::Emergency && now_ms < self.next_allowed_ms {
            return None;
        }
        let next = self.queue.remove(0);
        self.history[self.hist_cursor] = HistoryEntry {
            hash: next.semantic_hash,
            spoken_ms: now_ms,
            valid: true,
        };
        self.hist_cursor = (self.hist_cursor + 1) % HISTORY_SIZE;
        self.next_allowed_ms = now_ms + self.min_stagger_ms;
        Some(next)
    }

    pub fn cancel_all(&mut self) {
        self.queue.clear();
    }
}

pub struct CompassHysteresis {
    current: CompassSector,
    hysteresis_deg: f64,
    initialized: bool,
}

impl CompassHysteresis {
    pub fn new(hysteresis_deg: f64) -> Self {
        Self {
            current: CompassSector::N,
            hysteresis_deg: if hysteresis_deg.is_finite() { hysteresis_deg.clamp(0.0, 15.0) } else { 4.0 },
            initialized: false,
        }
    }

    pub fn update(&mut self, heading_deg: f64) -> Option<CompassSector> {
        if !heading_deg.is_finite() {
            return None;
        }
        let deg = heading_deg.rem_euclid(360.0);
        let raw = CompassSector::from_u8((((deg + 22.5) / 45.0).floor() as u8) & 7);
        if !self.initialized {
            self.current = raw;
            self.initialized = true;
            return Some(self.current);
        }
        let center = (self.current as u8) as f64 * 45.0;
        let mut delta = (deg - center + 540.0).rem_euclid(360.0) - 180.0;
        if delta < -180.0 {
            delta += 360.0;
        }
        if delta.abs() <= 22.5 + self.hysteresis_deg {
            return None;
        }
        if raw != self.current {
            self.current = raw;
            return Some(self.current);
        }
        None
    }
}

pub fn fnv1a64(bytes: &[u8]) -> u64 {
    let mut h: u64 = 14695981039346656037;
    for &b in bytes {
        h ^= b as u64;
        h = h.wrapping_mul(1099511628211);
    }
    h
}

pub fn estimate_speech_ms(chars: u32, commas: u32, stops: u32, speech_rate: f64) -> f64 {
    let rate = if speech_rate.is_finite() && (0.4..=3.0).contains(&speech_rate) {
        speech_rate
    } else {
        1.0
    };
    let total = (chars as f64 * 62.0) / rate + (commas as f64 * 160.0 + stops as f64 * 320.0) / rate.sqrt();
    total.max(IPADOS_MIN_STAGGER_MS)
}

fn srgb_linear(c: u8) -> f64 {
    let s = c as f64 / 255.0;
    if s <= 0.03928 { s / 12.92 } else { ((s + 0.055) / 1.055).powf(2.4) }
}

pub fn audit_contrast(bg: (u8, u8, u8), fg: (u8, u8, u8)) -> ContrastAudit {
    let l1 = 0.2126 * srgb_linear(bg.0) + 0.7152 * srgb_linear(bg.1) + 0.0722 * srgb_linear(bg.2);
    let l2 = 0.2126 * srgb_linear(fg.0) + 0.7152 * srgb_linear(fg.1) + 0.0722 * srgb_linear(fg.2);
    let ratio = (l1.max(l2) + 0.05) / (l1.min(l2) + 0.05);
    ContrastAudit {
        ratio,
        passes_aa_normal: ratio >= 4.5,
        passes_aa_large: ratio >= 3.0,
        passes_aaa_normal: ratio >= 7.0,
    }
}

pub fn touch_target_accessible(width_px: f64, height_px: f64) -> bool {
    width_px.is_finite() && height_px.is_finite()
        && width_px >= MIN_TOUCH_TARGET_PX && height_px >= MIN_TOUCH_TARGET_PX
}
