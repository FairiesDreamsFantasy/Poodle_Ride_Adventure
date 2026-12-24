// SPDX-License-Identifier: GPL-3.0-or-later
// Package storybook provides WCAG 2.1 theme contrast and deterministic pagination.
package storybook

import "math"

type RGB8 struct{ R, G, B uint8 }

type PageSpan struct {
	StartWord int
	WordCount int
	LineCount int
}

func SrgbToLinear(ch uint8) float64 {
	s := float64(ch) / 255.0
	if s <= 0.04045 {
		return s / 12.92
	}
	return math.Pow((s+0.055)/1.055, 2.4)
}

func RelativeLuminance(c RGB8) float64 {
	return 0.2126*SrgbToLinear(c.R) + 0.7152*SrgbToLinear(c.G) + 0.0722*SrgbToLinear(c.B)
}

func ContrastRatio(a, b RGB8) float64 {
	l1, l2 := RelativeLuminance(a), RelativeLuminance(b)
	if l1 < l2 {
		l1, l2 = l2, l1
	}
	return (l1 + 0.05) / (l2 + 0.05)
}

func PaginateWordLengths(wordLengths []int, maxChars, maxLines int) []PageSpan {
	if len(wordLengths) == 0 || maxChars < 8 || maxLines <= 0 {
		return nil
	}
	var pages []PageSpan
	lineChars, pageLines, pageStart := 0, 1, 0
	for i, w := range wordLengths {
		if w > maxChars {
			w = maxChars
		}
		needed := w
		if lineChars > 0 {
			needed = lineChars + 1 + w
		}
		if needed > maxChars {
			pageLines++
			if pageLines > maxLines {
				pages = append(pages, PageSpan{pageStart, i - pageStart, maxLines})
				pageStart = i
				pageLines = 1
			}
			lineChars = w
		} else {
			lineChars = needed
		}
	}
	if pageStart < len(wordLengths) {
		pages = append(pages, PageSpan{pageStart, len(wordLengths) - pageStart, pageLines})
	}
	return pages
}
