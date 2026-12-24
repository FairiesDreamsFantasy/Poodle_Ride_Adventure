# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Storybook Reading Pacing & Branch AI (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
from typing import Dict, List, Sequence

NIGHT_START_HOUR = 16
NIGHT_END_HOUR = 3
FNV_OFFSET_BASIS = 14695981039346656037
FNV_PRIME = 1099511628211
FNV_MASK = 0xFFFFFFFFFFFFFFFF


class BookTheme(IntEnum):
    WHITE = 0
    CREAM = 1
    NIGHT = 2


@dataclass(frozen=True)
class ThemeSpec:
    theme: BookTheme
    bg_rgb: int
    fg_rgb: int
    contrast_ratio: float
    blue_light_reduction_pct: float
    auto_night_enforced: bool
    wcag_aaa_pass: bool


@dataclass(frozen=True)
class StoryBranch:
    branch_id: int
    from_page: int
    to_page: int
    required_flags: int = 0
    forbidden_flags: int = 0
    grant_flags: int = 0


@dataclass
class StoryProgress:
    current_page: int
    words_read: int
    story_flags: int
    bookmark_hash: int = 0


@dataclass(frozen=True)
class PacingReport:
    estimated_read_sec: float
    tts_cursor_ratio: float
    page_turn_ready: bool
    recommended_line_height: float


def _linearize_channel(c: int) -> float:
    s = c / 255.0
    return s / 12.92 if s <= 0.03928 else ((s + 0.055) / 1.055) ** 2.4


def _fnv_mix(h: int, v: int) -> int:
    return ((h ^ (v & FNV_MASK)) * FNV_PRIME) & FNV_MASK


def is_night_wellness_hour(local_hour_24: int) -> bool:
    h = local_hour_24 % 24
    return h >= NIGHT_START_HOUR or h < NIGHT_END_HOUR


def relative_luminance(rgb: int) -> float:
    r = (rgb >> 16) & 0xFF
    g = (rgb >> 8) & 0xFF
    b = rgb & 0xFF
    return 0.2126 * _linearize_channel(r) + 0.7152 * _linearize_channel(g) + 0.0722 * _linearize_channel(b)


def contrast_ratio(fg_rgb: int, bg_rgb: int) -> float:
    l1 = relative_luminance(fg_rgb)
    l2 = relative_luminance(bg_rgb)
    return (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05)


def resolve_theme(user_pref: BookTheme, local_hour_24: int) -> ThemeSpec:
    night = is_night_wellness_hour(local_hour_24)
    active = BookTheme.NIGHT if night else user_pref
    if active == BookTheme.WHITE:
        bg, fg, blue_red = 0xFFFFFF, 0x1A1A1A, 0.0
    elif active == BookTheme.CREAM:
        bg, fg, blue_red = 0xFDF6E3, 0x2B2118, 24.0
    else:
        bg, fg, blue_red = 0x121016, 0xF3E6C8, 78.0
    cr = contrast_ratio(fg, bg)
    return ThemeSpec(active, bg, fg, cr, blue_red, night, cr >= 7.0)


def estimate_pacing(
    word_count: int,
    sentence_count: int,
    wpm: float,
    elapsed_sec: float,
    font_scale: float,
) -> PacingReport:
    safe_wpm = max(60.0, min(400.0, wpm))
    safe_elapsed = max(0.0, elapsed_sec)
    safe_scale = max(0.75, min(2.5, font_scale))
    base_sec = (word_count / safe_wpm) * 60.0 + sentence_count * 0.35
    if base_sec < 1.0 and word_count > 0:
        base_sec = 1.0
    ratio = 1.0 if base_sec <= 1e-6 else min(1.0, safe_elapsed / base_sec)
    lh = max(1.50, 1.55 + 0.12 * (safe_scale - 1.0))
    return PacingReport(base_sec, ratio, ratio >= 0.85, lh)


def is_branch_unlocked(branch: StoryBranch, current_page: int, story_flags: int) -> bool:
    return (
        branch.from_page == current_page
        and (story_flags & branch.required_flags) == branch.required_flags
        and (story_flags & branch.forbidden_flags) == 0
    )


def apply_branch(progress: StoryProgress, branch: StoryBranch) -> bool:
    if not is_branch_unlocked(branch, progress.current_page, progress.story_flags):
        return False
    progress.current_page = branch.to_page
    progress.story_flags |= branch.grant_flags
    progress.bookmark_hash = compute_bookmark_hash(progress.current_page, progress.words_read, progress.story_flags)
    return True


def detect_cycle(branches: Sequence[StoryBranch], start_page: int) -> bool:
    adj: Dict[int, List[int]] = {}
    for b in branches:
        adj.setdefault(b.from_page, []).append(b.to_page)
    state: Dict[int, int] = {}

    def dfs(u: int) -> bool:
        state[u] = 1
        for v in adj.get(u, ()):
            st = state.get(v, 0)
            if st == 1:
                return True
            if st == 0 and dfs(v):
                return True
        state[u] = 2
        return False

    return dfs(start_page)


def compute_bookmark_hash(current_page: int, words_read: int, story_flags: int) -> int:
    h = FNV_OFFSET_BASIS
    h = _fnv_mix(h, current_page)
    h = _fnv_mix(h, words_read)
    h = _fnv_mix(h, story_flags)
    h = _fnv_mix(h, 0x505241424F4F4B)
    return h


def verify_bookmark(progress: StoryProgress) -> bool:
    return progress.bookmark_hash == compute_bookmark_hash(
        progress.current_page, progress.words_read, progress.story_flags
    )
