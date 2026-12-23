// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Storybook Reading Pacing & Branch AI (Go)

package storybookpacing

import "math"

const (
	NightStartHour = 16
	NightEndHour   = 3
)

type BookTheme uint8

const (
	ThemeWhite BookTheme = iota
	ThemeCream
	ThemeNight
)

type ThemeSpec struct {
	Theme                 BookTheme
	BgRGB                 uint32
	FgRGB                 uint32
	ContrastRatio         float64
	BlueLightReductionPct float64
	AutoNightEnforced     bool
	WcagAaaPass           bool
}

type StoryBranch struct {
	BranchID       uint32
	FromPage       uint32
	ToPage         uint32
	RequiredFlags  uint64
	ForbiddenFlags uint64
	GrantFlags     uint64
}

type StoryProgress struct {
	CurrentPage  uint32
	WordsRead    uint32
	StoryFlags   uint64
	BookmarkHash uint64
}

type PacingReport struct {
	EstimatedReadSec      float64
	TtsCursorRatio        float64
	PageTurnReady         bool
	RecommendedLineHeight float64
}

func linearizeChannel(c uint8) float64 {
	s := float64(c) / 255.0
	if s <= 0.03928 {
		return s / 12.92
	}
	return math.Pow((s+0.055)/1.055, 2.4)
}

func fnvMix(h, v uint64) uint64 {
	return (h ^ v) * 1099511628211
}

func IsNightWellnessHour(localHour24 int) bool {
	h := ((localHour24 % 24) + 24) % 24
	return h >= NightStartHour || h < NightEndHour
}

func RelativeLuminance(rgb uint32) float64 {
	r := uint8((rgb >> 16) & 0xFF)
	g := uint8((rgb >> 8) & 0xFF)
	b := uint8(rgb & 0xFF)
	return 0.2126*linearizeChannel(r) + 0.7152*linearizeChannel(g) + 0.0722*linearizeChannel(b)
}

func ContrastRatio(fgRGB, bgRGB uint32) float64 {
	l1 := RelativeLuminance(fgRGB)
	l2 := RelativeLuminance(bgRGB)
	return (math.Max(l1, l2) + 0.05) / (math.Min(l1, l2) + 0.05)
}

func ResolveTheme(userPref BookTheme, localHour24 int) ThemeSpec {
	night := IsNightWellnessHour(localHour24)
	active := userPref
	if night {
		active = ThemeNight
	}
	var bg, fg uint32
	var blueRed float64
	switch active {
	case ThemeWhite:
		bg, fg, blueRed = 0xFFFFFF, 0x1A1A1A, 0.0
	case ThemeCream:
		bg, fg, blueRed = 0xFDF6E3, 0x2B2118, 24.0
	default:
		active = ThemeNight
		bg, fg, blueRed = 0x121016, 0xF3E6C8, 78.0
	}
	cr := ContrastRatio(fg, bg)
	return ThemeSpec{active, bg, fg, cr, blueRed, night, cr >= 7.0}
}

func EstimatePacing(wordCount, sentenceCount uint32, wpm, elapsedSec, fontScale float64) PacingReport {
	safeWpm := math.Max(60.0, math.Min(400.0, wpm))
	safeElapsed := math.Max(0.0, elapsedSec)
	safeScale := math.Max(0.75, math.Min(2.5, fontScale))
	baseSec := (float64(wordCount)/safeWpm)*60.0 + float64(sentenceCount)*0.35
	if baseSec < 1.0 && wordCount > 0 {
		baseSec = 1.0
	}
	ratio := 1.0
	if baseSec > 1e-6 {
		ratio = math.Min(1.0, safeElapsed/baseSec)
	}
	lh := math.Max(1.50, 1.55+0.12*(safeScale-1.0))
	return PacingReport{baseSec, ratio, ratio >= 0.85, lh}
}

func IsBranchUnlocked(branch StoryBranch, currentPage uint32, storyFlags uint64) bool {
	return branch.FromPage == currentPage &&
		(storyFlags&branch.RequiredFlags) == branch.RequiredFlags &&
		(storyFlags&branch.ForbiddenFlags) == 0
}

func ApplyBranch(progress *StoryProgress, branch StoryBranch) bool {
	if progress == nil || !IsBranchUnlocked(branch, progress.CurrentPage, progress.StoryFlags) {
		return false
	}
	progress.CurrentPage = branch.ToPage
	progress.StoryFlags |= branch.GrantFlags
	progress.BookmarkHash = ComputeBookmarkHash(progress.CurrentPage, progress.WordsRead, progress.StoryFlags)
	return true
}

func DetectCycle(branches []StoryBranch, startPage uint32) bool {
	adj := make(map[uint32][]uint32)
	for _, b := range branches {
		adj[b.FromPage] = append(adj[b.FromPage], b.ToPage)
	}
	state := make(map[uint32]int)
	var dfs func(uint32) bool
	dfs = func(u uint32) bool {
		state[u] = 1
		for _, v := range adj[u] {
			if state[v] == 1 {
				return true
			}
			if state[v] == 0 && dfs(v) {
				return true
			}
		}
		state[u] = 2
		return false
	}
	return dfs(startPage)
}

func ComputeBookmarkHash(currentPage, wordsRead uint32, storyFlags uint64) uint64 {
	var h uint64 = 14695981039346656037
	h = fnvMix(h, uint64(currentPage))
	h = fnvMix(h, uint64(wordsRead))
	h = fnvMix(h, storyFlags)
	h = fnvMix(h, 0x505241424F4F4B)
	return h
}

func VerifyBookmark(progress StoryProgress) bool {
	return progress.BookmarkHash == ComputeBookmarkHash(progress.CurrentPage, progress.WordsRead, progress.StoryFlags)
}
