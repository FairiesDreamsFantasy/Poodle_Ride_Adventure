// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Storybook Reading Pacing & Branch AI (Rust)

use std::collections::HashMap;

pub const NIGHT_START_HOUR: i32 = 16;
pub const NIGHT_END_HOUR: i32 = 3;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(u8)]
pub enum BookTheme {
    White = 0,
    Cream = 1,
    Night = 2,
}

#[derive(Debug, Clone, Copy)]
pub struct ThemeSpec {
    pub theme: BookTheme,
    pub bg_rgb: u32,
    pub fg_rgb: u32,
    pub contrast_ratio: f64,
    pub blue_light_reduction_pct: f64,
    pub auto_night_enforced: bool,
    pub wcag_aaa_pass: bool,
}

#[derive(Debug, Clone, Copy)]
pub struct StoryBranch {
    pub branch_id: u32,
    pub from_page: u32,
    pub to_page: u32,
    pub required_flags: u64,
    pub forbidden_flags: u64,
    pub grant_flags: u64,
}

#[derive(Debug, Clone, Copy)]
pub struct StoryProgress {
    pub current_page: u32,
    pub words_read: u32,
    pub story_flags: u64,
    pub bookmark_hash: u64,
}

#[derive(Debug, Clone, Copy)]
pub struct PacingReport {
    pub estimated_read_sec: f64,
    pub tts_cursor_ratio: f64,
    pub page_turn_ready: bool,
    pub recommended_line_height: f64,
}

fn linearize_channel(c: u8) -> f64 {
    let s = f64::from(c) / 255.0;
    if s <= 0.03928 { s / 12.92 } else { ((s + 0.055) / 1.055).powf(2.4) }
}

fn fnv_mix(h: u64, v: u64) -> u64 {
    (h ^ v).wrapping_mul(1099511628211u64)
}

pub fn is_night_wellness_hour(local_hour_24: i32) -> bool {
    let h = local_hour_24.rem_euclid(24);
    h >= NIGHT_START_HOUR || h < NIGHT_END_HOUR
}

pub fn relative_luminance(rgb: u32) -> f64 {
    let r = ((rgb >> 16) & 0xFF) as u8;
    let g = ((rgb >> 8) & 0xFF) as u8;
    let b = (rgb & 0xFF) as u8;
    0.2126 * linearize_channel(r) + 0.7152 * linearize_channel(g) + 0.0722 * linearize_channel(b)
}

pub fn contrast_ratio(fg_rgb: u32, bg_rgb: u32) -> f64 {
    let l1 = relative_luminance(fg_rgb);
    let l2 = relative_luminance(bg_rgb);
    (l1.max(l2) + 0.05) / (l1.min(l2) + 0.05)
}

pub fn resolve_theme(user_pref: BookTheme, local_hour_24: i32) -> ThemeSpec {
    let night = is_night_wellness_hour(local_hour_24);
    let active = if night { BookTheme::Night } else { user_pref };
    let (bg_rgb, fg_rgb, blue_red) = match active {
        BookTheme::White => (0xFFFFFF, 0x1A1A1A, 0.0),
        BookTheme::Cream => (0xFDF6E3, 0x2B2118, 24.0),
        BookTheme::Night => (0x121016, 0xF3E6C8, 78.0),
    };
    let cr = contrast_ratio(fg_rgb, bg_rgb);
    ThemeSpec {
        theme: active,
        bg_rgb,
        fg_rgb,
        contrast_ratio: cr,
        blue_light_reduction_pct: blue_red,
        auto_night_enforced: night,
        wcag_aaa_pass: cr >= 7.0,
    }
}

pub fn estimate_pacing(
    word_count: u32,
    sentence_count: u32,
    wpm: f64,
    elapsed_sec: f64,
    font_scale: f64,
) -> PacingReport {
    let safe_wpm = wpm.clamp(60.0, 400.0);
    let safe_elapsed = elapsed_sec.max(0.0);
    let safe_scale = font_scale.clamp(0.75, 2.5);
    let mut base_sec = (f64::from(word_count) / safe_wpm) * 60.0 + f64::from(sentence_count) * 0.35;
    if base_sec < 1.0 && word_count > 0 {
        base_sec = 1.0;
    }
    let ratio = if base_sec <= 1e-6 { 1.0 } else { (safe_elapsed / base_sec).min(1.0) };
    let lh = (1.55 + 0.12 * (safe_scale - 1.0)).max(1.50);
    PacingReport {
        estimated_read_sec: base_sec,
        tts_cursor_ratio: ratio,
        page_turn_ready: ratio >= 0.85,
        recommended_line_height: lh,
    }
}

pub fn is_branch_unlocked(branch: &StoryBranch, current_page: u32, story_flags: u64) -> bool {
    branch.from_page == current_page
        && (story_flags & branch.required_flags) == branch.required_flags
        && (story_flags & branch.forbidden_flags) == 0
}

pub fn apply_branch(progress: &mut StoryProgress, branch: &StoryBranch) -> bool {
    if !is_branch_unlocked(branch, progress.current_page, progress.story_flags) {
        return false;
    }
    progress.current_page = branch.to_page;
    progress.story_flags |= branch.grant_flags;
    progress.bookmark_hash = compute_bookmark_hash(progress.current_page, progress.words_read, progress.story_flags);
    true
}

pub fn detect_cycle(branches: &[StoryBranch], start_page: u32) -> bool {
    let mut adj: HashMap<u32, Vec<u32>> = HashMap::new();
    for b in branches {
        adj.entry(b.from_page).or_default().push(b.to_page);
    }
    fn dfs(u: u32, adj: &HashMap<u32, Vec<u32>>, state: &mut HashMap<u32, u8>) -> bool {
        state.insert(u, 1);
        if let Some(neighbors) = adj.get(&u) {
            for &v in neighbors {
                match state.get(&v).copied().unwrap_or(0) {
                    1 => return true,
                    0 => {
                        if dfs(v, adj, state) {
                            return true;
                        }
                    }
                    _ => {}
                }
            }
        }
        state.insert(u, 2);
        false
    }
    let mut state = HashMap::new();
    dfs(start_page, &adj, &mut state)
}

pub fn compute_bookmark_hash(current_page: u32, words_read: u32, story_flags: u64) -> u64 {
    let mut h = 14695981039346656037u64;
    h = fnv_mix(h, u64::from(current_page));
    h = fnv_mix(h, u64::from(words_read));
    h = fnv_mix(h, story_flags);
    h = fnv_mix(h, 0x505241424F4F4Bu64);
    h
}

pub fn verify_bookmark(progress: &StoryProgress) -> bool {
    progress.bookmark_hash == compute_bookmark_hash(progress.current_page, progress.words_read, progress.story_flags)
}
