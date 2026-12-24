# SPDX-License-Identifier: GPL-3.0-or-later
"""Storybook WCAG 2.1 contrast verifier, paginator, and iPadOS narration stagger scheduler."""

from __future__ import annotations

from dataclasses import dataclass
from typing import List, Tuple

THEME_WHITE = 0
THEME_CREAM = 1
THEME_NIGHT = 2


def srgb_to_linear(ch: int) -> float:
    s = max(0, min(255, int(ch))) / 255.0
    return s / 12.92 if s <= 0.04045 else ((s + 0.055) / 1.055) ** 2.4


def relative_luminance(rgb: Tuple[int, int, int]) -> float:
    return 0.2126 * srgb_to_linear(rgb[0]) + 0.7152 * srgb_to_linear(rgb[1]) + 0.0722 * srgb_to_linear(rgb[2])


def contrast_ratio(a: Tuple[int, int, int], b: Tuple[int, int, int]) -> float:
    l1, l2 = relative_luminance(a), relative_luminance(b)
    hi, lo = (l1, l2) if l1 >= l2 else (l2, l1)
    return (hi + 0.05) / (lo + 0.05)


@dataclass
class PageSpan:
    start_word: int
    word_count: int
    line_count: int


def paginate_word_lengths(word_lengths: List[int], max_chars: int, max_lines: int) -> List[PageSpan]:
    if not word_lengths or max_chars < 8 or max_lines <= 0:
        return []
    pages: List[PageSpan] = []
    line_chars = 0
    page_lines = 1
    page_start = 0
    for i, raw in enumerate(word_lengths):
        w = min(max(0, int(raw)), max_chars)
        needed = w if line_chars == 0 else line_chars + 1 + w
        if needed > max_chars:
            page_lines += 1
            if page_lines > max_lines:
                pages.append(PageSpan(page_start, i - page_start, max_lines))
                page_start = i
                page_lines = 1
            line_chars = w
        else:
            line_chars = needed
    if page_start < len(word_lengths):
        pages.append(PageSpan(page_start, len(word_lengths) - page_start, page_lines))
    if len(pages) >= 2 and pages[-1].line_count == 1 and pages[-1].word_count == 1 and pages[-2].word_count > 4:
        pages[-2].word_count -= 1
        pages[-1].start_word -= 1
        pages[-1].word_count += 1
    return pages
