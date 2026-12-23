// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — UI Ads Policy & Interstitial Cadence AI (Rust)

pub const LEVEL_INTERVAL: u32 = 8;
pub const SKIP_UNLOCK_SEC: f64 = 30.0;
pub const AUTO_CONTINUE_SEC: f64 = 120.0;
pub const REVIVE_ZONE_ID: u32 = 13;
pub const WCAG_AA_RATIO: f64 = 4.5;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AdSessionState {
    Idle,
    LockedPlay,
    Skippable,
    Completed,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AdTriggerKind {
    None,
    InitialRide,
    Level8Step,
    ReviveZone13,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Rgb8 {
    pub r: u8,
    pub g: u8,
    pub b: u8,
}

pub struct AdsCadenceController {
    state: AdSessionState,
    trigger: AdTriggerKind,
    elapsed_sec: f64,
    skip_unlocked: bool,
    gameplay_audio_muted: bool,
    completed_count: u32,
    skipped_count: u32,
    revive_z13_uses: u32,
}

impl Default for AdsCadenceController {
    fn default() -> Self {
        Self {
            state: AdSessionState::Idle,
            trigger: AdTriggerKind::None,
            elapsed_sec: 0.0,
            skip_unlocked: false,
            gameplay_audio_muted: false,
            completed_count: 0,
            skipped_count: 0,
            revive_z13_uses: 0,
        }
    }
}

impl AdsCadenceController {
    pub fn should_trigger_level_break(from_level: u32, to_level: u32) -> bool {
        from_level > 0 && to_level == from_level + 1 && (from_level % LEVEL_INTERVAL) == 0
    }

    pub fn can_revive_zone13(&self, zone_id: u32, max_revives: u32) -> bool {
        zone_id == REVIVE_ZONE_ID && self.revive_z13_uses < max_revives.max(1)
    }

    pub fn begin(&mut self, trigger: AdTriggerKind) -> bool {
        if trigger == AdTriggerKind::None {
            return false;
        }
        self.state = AdSessionState::LockedPlay;
        self.trigger = trigger;
        self.elapsed_sec = 0.0;
        self.skip_unlocked = false;
        self.gameplay_audio_muted = true;
        if trigger == AdTriggerKind::ReviveZone13 {
            self.revive_z13_uses += 1;
        }
        true
    }

    pub fn tick(&mut self, dt_sec: f64) -> bool {
        if dt_sec < 0.0 || !matches!(self.state, AdSessionState::LockedPlay | AdSessionState::Skippable) {
            return false;
        }
        self.elapsed_sec += dt_sec;
        if self.elapsed_sec >= SKIP_UNLOCK_SEC {
            self.skip_unlocked = true;
            self.state = AdSessionState::Skippable;
        }
        if self.elapsed_sec >= AUTO_CONTINUE_SEC {
            self.state = AdSessionState::Completed;
            self.gameplay_audio_muted = false;
            self.completed_count += 1;
            return true;
        }
        false
    }

    pub fn request_skip(&mut self) -> bool {
        if self.state != AdSessionState::Skippable || !self.skip_unlocked {
            return false;
        }
        self.state = AdSessionState::Completed;
        self.gameplay_audio_muted = false;
        self.skipped_count += 1;
        self.completed_count += 1;
        true
    }

    pub fn seconds_until_skip(&self) -> f64 {
        if self.skip_unlocked { 0.0 } else { (SKIP_UNLOCK_SEC - self.elapsed_sec).max(0.0) }
    }

    pub fn seconds_until_auto(&self) -> f64 {
        if matches!(self.state, AdSessionState::Completed | AdSessionState::Idle) {
            0.0
        } else {
            (AUTO_CONTINUE_SEC - self.elapsed_sec).max(0.0)
        }
    }

    fn linearize(ch: u8) -> f64 {
        let c = (ch as f64) / 255.0;
        if c <= 0.03928 { c / 12.92 } else { ((c + 0.055) / 1.055).powf(2.4) }
    }

    pub fn relative_luminance(c: Rgb8) -> f64 {
        0.2126 * Self::linearize(c.r) + 0.7152 * Self::linearize(c.g) + 0.0722 * Self::linearize(c.b)
    }

    pub fn contrast_ratio(a: Rgb8, b: Rgb8) -> f64 {
        let la = Self::relative_luminance(a);
        let lb = Self::relative_luminance(b);
        (la.max(lb) + 0.05) / (la.min(lb) + 0.05)
    }

    pub fn choose_accessible_ink(bg: Rgb8) -> (Rgb8, f64) {
        let white = Rgb8 { r: 255, g: 255, b: 255 };
        let dark = Rgb8 { r: 16, g: 18, b: 22 };
        let rw = Self::contrast_ratio(bg, white);
        let rd = Self::contrast_ratio(bg, dark);
        if rw >= rd { (white, rw) } else { (dark, rd) }
    }

    pub fn state(&self) -> AdSessionState { self.state }
    pub fn gameplay_audio_muted(&self) -> bool { self.gameplay_audio_muted }
}
