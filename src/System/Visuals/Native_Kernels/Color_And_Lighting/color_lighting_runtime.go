// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Colorimetry, WCAG 2.1 & Night Mode Runtime (Go)

package colorlightingkernel

import "math"

const (
	NightModeStartHour = 16
	NightModeEndHour   = 3
)

type StorybookTheme uint8

const (
	ThemeWhite StorybookTheme = iota
	ThemeCream
	ThemeNight
)

type Rgb struct {
	R, G, B float64
}

type WcagReport struct {
	LumFg         float64
	LumBg         float64
	ContrastRatio float64
	PassesAa      bool
	PassesAaa     bool
}

func clamp01(v float64) float64 {
	if v < 0.0 {
		return 0.0
	}
	if v > 1.0 {
		return 1.0
	}
	return v
}

func SrgbToLinear(c float64) float64 {
	x := clamp01(c)
	if x <= 0.04045 {
		return x / 12.92
	}
	return math.Pow((x+0.055)/1.055, 2.4)
}

func LinearToSrgb(c float64) float64 {
	x := clamp01(c)
	if x <= 0.0031308 {
		return x * 12.92
	}
	return 1.055*math.Pow(x, 1.0/2.4) - 0.055
}

func RelativeLuminance(srgb Rgb) float64 {
	return 0.2126*SrgbToLinear(srgb.R) +
		0.7152*SrgbToLinear(srgb.G) +
		0.0722*SrgbToLinear(srgb.B)
}

func EvaluateWcagContrast(fg, bg Rgb) WcagReport {
	lf := RelativeLuminance(fg)
	lb := RelativeLuminance(bg)
	hi := math.Max(lf, lb)
	lo := math.Min(lf, lb)
	ratio := (hi + 0.05) / (lo + 0.05)
	return WcagReport{
		LumFg:         lf,
		LumBg:         lb,
		ContrastRatio: ratio,
		PassesAa:      ratio >= 4.5,
		PassesAaa:     ratio >= 7.0,
	}
}

func IsNightModeHour(localHour24 uint8) bool {
	h := localHour24 % 24
	return h >= NightModeStartHour || h < NightModeEndHour
}

func NightModeStrength(localHour24, localMinute uint8) float64 {
	h := localHour24 % 24
	m := localMinute
	if m > 59 {
		m = 59
	}
	if !IsNightModeHour(h) {
		return 0.0
	}
	if h == NightModeStartHour && m < 30 {
		return 0.35 + 0.65*(float64(m)/30.0)
	}
	return 1.0
}

func ApplyCircadianBlueFilter(srgb Rgb, strength float64, theme StorybookTheme) Rgb {
	s := clamp01(strength)
	rl := SrgbToLinear(srgb.R)
	gl := SrgbToLinear(srgb.G)
	bl := SrgbToLinear(srgb.B)
	lumBefore := 0.2126*rl + 0.7152*gl + 0.0722*bl

	rl *= 1.0 + 0.04*s
	gl *= 1.0 - 0.09*s
	bl *= 1.0 - 0.38*s

	if theme == ThemeCream {
		gl *= 0.97
		bl *= 0.89
	} else if theme == ThemeNight {
		rl *= 0.92
		gl *= 0.86
		bl *= 0.74
	}

	lumAfter := 0.2126*rl + 0.7152*gl + 0.0722*bl
	if lumAfter > 1e-6 {
		gain := math.Max(0.88, math.Min(1.12, lumBefore/lumAfter))
		restore := 1.0 + (gain-1.0)*(0.35*s)
		rl *= restore
		gl *= restore
		bl *= restore
	}

	return Rgb{
		R: LinearToSrgb(rl),
		G: LinearToSrgb(gl),
		B: LinearToSrgb(bl),
	}
}

func NoseSpecular(ndoth float64, warmAndDry bool) float64 {
	c := clamp01(ndoth)
	if warmAndDry {
		return 0.78 * math.Pow(c, 96.0)
	}
	return 0.45 * math.Pow(c, 40.0)
}
