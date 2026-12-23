// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Accessibility TTS Prosody & Stagger AI (Rust)

pub const IPADOS_MIN_STAGGER_MS: f64 = 180.0;
pub const MAX_RETRIES: u32 = 3;
pub const BASE_WPM: f64 = 165.0;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SpeechMood {
    Neutral,
    Storybook,
    Navigation,
    Landmark,
    Urgent,
    Celebration,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum VerbosityProfile {
    Concise,
    Balanced,
    Detailed,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SchedulerState {
    Idle,
    Speaking,
    Cooldown,
    Backoff,
}

#[derive(Debug, Clone, Copy)]
pub struct ProsodyEnvelope {
    pub rate: f64,
    pub pitch: f64,
    pub volume: f64,
    pub pre_pause_ms: f64,
    pub post_pause_ms: f64,
}

#[derive(Debug, Default, Clone, Copy)]
pub struct UtteranceTiming {
    pub word_count: usize,
    pub clause_breaks: usize,
    pub sentence_breaks: usize,
    pub speech_ms: f64,
    pub pause_ms: f64,
    pub total_ms: f64,
}

pub struct TtsProsodyScheduler {
    state: SchedulerState,
    verbosity: VerbosityProfile,
    last_speak_ms: f64,
    cooldown_until_ms: f64,
    min_stagger_ms: f64,
    retry_count: u32,
    dispatched_count: u32,
    dropped_count: u32,
}

impl TtsProsodyScheduler {
    pub fn new(verbosity: VerbosityProfile, min_stagger_ms: f64) -> Self {
        Self {
            state: SchedulerState::Idle,
            verbosity,
            last_speak_ms: -1e9,
            cooldown_until_ms: 0.0,
            min_stagger_ms: min_stagger_ms.max(IPADOS_MIN_STAGGER_MS),
            retry_count: 0,
            dispatched_count: 0,
            dropped_count: 0,
        }
    }

    pub fn compute_prosody(mood: SpeechMood, user_rate_scale: f64) -> ProsodyEnvelope {
        let scale = (if user_rate_scale > 0.0 { user_rate_scale } else { 1.0 }).clamp(0.70, 1.40);
        let (r, p, v, pre, post) = match mood {
            SpeechMood::Storybook => (0.92, 0.98, 0.96, 80.0, 220.0),
            SpeechMood::Navigation => (1.08, 1.02, 1.00, 0.0, 90.0),
            SpeechMood::Landmark => (0.98, 1.05, 1.00, 40.0, 160.0),
            SpeechMood::Urgent => (1.18, 1.12, 1.00, 0.0, 60.0),
            SpeechMood::Celebration => (1.04, 1.14, 1.00, 50.0, 180.0),
            SpeechMood::Neutral => (1.00, 1.00, 1.00, 0.0, 120.0),
        };
        ProsodyEnvelope {
            rate: (r * scale).clamp(0.75, 1.35),
            pitch: p.clamp(0.85, 1.20),
            volume: v.clamp(0.20, 1.00),
            pre_pause_ms: pre,
            post_pause_ms: post,
        }
    }

    pub fn estimate_timing(text: &str, rate: f64) -> UtteranceTiming {
        if text.is_empty() {
            return UtteranceTiming::default();
        }
        let mut in_word = false;
        let mut words = 0usize;
        let mut clauses = 0usize;
        let mut sentences = 0usize;
        let mut pause_ms = 0.0;

        for c in text.chars() {
            if c.is_alphanumeric() || c == '\'' {
                if !in_word {
                    words += 1;
                    in_word = true;
                }
            } else {
                in_word = false;
                match c {
                    ',' => { clauses += 1; pause_ms += 140.0; }
                    ';' | ':' => { clauses += 1; pause_ms += 220.0; }
                    '.' | '!' | '?' => { sentences += 1; pause_ms += 340.0; }
                    _ => {}
                }
            }
        }
        let clamped_rate = (if rate > 0.0 { rate } else { 1.0 }).clamp(0.50, 2.00);
        let speech_ms = (words as f64) * ((60000.0 / BASE_WPM) / clamped_rate);
        let scaled_pause = pause_ms / clamped_rate.sqrt();
        UtteranceTiming {
            word_count: words,
            clause_breaks: clauses,
            sentence_breaks: sentences,
            speech_ms,
            pause_ms: scaled_pause,
            total_ms: speech_ms + scaled_pause,
        }
    }

    pub fn passes_verbosity(verbosity: VerbosityProfile, priority: u32) -> bool {
        match verbosity {
            VerbosityProfile::Concise => priority >= 3,
            VerbosityProfile::Balanced => priority >= 2,
            VerbosityProfile::Detailed => true,
        }
    }

    pub fn can_dispatch(&self, now_ms: f64, is_urgent: bool) -> bool {
        if is_urgent {
            return (now_ms - self.last_speak_ms) >= (0.5 * self.min_stagger_ms);
        }
        if self.state == SchedulerState::Speaking || now_ms < self.cooldown_until_ms {
            return false;
        }
        (now_ms - self.last_speak_ms) >= self.min_stagger_ms
    }

    pub fn dispatch(&mut self, now_ms: f64, estimated_ms: f64, is_urgent: bool) -> f64 {
        if !self.can_dispatch(now_ms, is_urgent) {
            let wait = ((self.last_speak_ms + self.min_stagger_ms) - now_ms)
                .max(self.cooldown_until_ms - now_ms);
            return if wait > 0.0 { wait } else { self.min_stagger_ms };
        }
        self.state = SchedulerState::Speaking;
        self.last_speak_ms = now_ms;
        self.cooldown_until_ms = now_ms + (if estimated_ms > 0.0 { estimated_ms } else { 250.0 }) + self.min_stagger_ms;
        self.retry_count = 0;
        self.dispatched_count += 1;
        0.0
    }

    pub fn on_complete(&mut self, now_ms: f64) {
        self.state = SchedulerState::Cooldown;
        self.cooldown_until_ms = now_ms + self.min_stagger_ms;
        self.retry_count = 0;
    }

    pub fn on_stall(&mut self, now_ms: f64) -> Option<f64> {
        if self.retry_count >= MAX_RETRIES {
            self.state = SchedulerState::Idle;
            self.retry_count = 0;
            self.dropped_count += 1;
            self.cooldown_until_ms = now_ms + self.min_stagger_ms;
            return None;
        }
        let backoff = self.min_stagger_ms * ((1u32 << self.retry_count) as f64);
        self.retry_count += 1;
        self.state = SchedulerState::Backoff;
        self.cooldown_until_ms = now_ms + backoff;
        Some(backoff)
    }

    pub fn verbosity(&self) -> VerbosityProfile { self.verbosity }
    pub fn dispatched_count(&self) -> u32 { self.dispatched_count }
    pub fn dropped_count(&self) -> u32 { self.dropped_count }
}
