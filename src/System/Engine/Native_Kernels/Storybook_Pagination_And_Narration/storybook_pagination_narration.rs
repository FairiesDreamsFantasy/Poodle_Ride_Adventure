// SPDX-License-Identifier: GPL-3.0-or-later
//! storybook_pagination_narration.rs — Rust WCAG 2.1 contrast, paginator, & narration stagger

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum StoryTheme { White, Cream, Night }

#[derive(Debug, Clone, Copy)]
pub struct Rgb8 { pub r: u8, pub g: u8, pub b: u8 }

#[derive(Debug, Clone, Copy)]
pub struct PageSpan {
    pub start_word: usize,
    pub word_count: usize,
    pub line_count: usize,
}

pub fn srgb_to_linear(ch: u8) -> f64 {
    let s = ch as f64 / 255.0;
    if s <= 0.04045 { s / 12.92 } else { ((s + 0.055) / 1.055).powf(2.4) }
}

pub fn relative_luminance(c: Rgb8) -> f64 {
    0.2126 * srgb_to_linear(c.r) + 0.7152 * srgb_to_linear(c.g) + 0.0722 * srgb_to_linear(c.b)
}

pub fn contrast_ratio(a: Rgb8, b: Rgb8) -> f64 {
    let (l1, l2) = (relative_luminance(a), relative_luminance(b));
    let (hi, lo) = if l1 >= l2 { (l1, l2) } else { (l2, l1) };
    (hi + 0.05) / (lo + 0.05)
}

pub fn resolve_active_theme(preferred: StoryTheme, hour_24: i32, minute: i32) -> StoryTheme {
    if hour_24 >= 16 || hour_24 < 3 || (hour_24 == 3 && minute == 0) {
        StoryTheme::Night
    } else {
        preferred
    }
}

pub fn paginate_words(word_lengths: &[usize], max_chars: usize, max_lines: usize) -> Vec<PageSpan> {
    let mut pages = Vec::new();
    if word_lengths.is_empty() || max_chars < 8 || max_lines == 0 {
        return pages;
    }
    let (mut line_chars, mut page_lines, mut page_start) = (0usize, 1usize, 0usize);
    for (i, &raw_len) in word_lengths.iter().enumerate() {
        let w = raw_len.min(max_chars);
        let needed = if line_chars == 0 { w } else { line_chars + 1 + w };
        if needed > max_chars {
            page_lines += 1;
            if page_lines > max_lines {
                pages.push(PageSpan { start_word: page_start, word_count: i - page_start, line_count: max_lines });
                page_start = i;
                page_lines = 1;
            }
            line_chars = w;
        } else {
            line_chars = needed;
        }
    }
    if page_start < word_lengths.len() {
        pages.push(PageSpan { start_word: page_start, word_count: word_lengths.len() - page_start, line_count: page_lines });
    }
    if pages.len() >= 2 {
        let n = pages.len();
        if pages[n - 1].line_count == 1 && pages[n - 1].word_count == 1 && pages[n - 2].word_count > 4 {
            pages[n - 2].word_count -= 1;
            pages[n - 1].start_word -= 1;
            pages[n - 1].word_count += 1;
        }
    }
    pages
}
