// SPDX-License-Identifier: GPL-3.0-or-later
package quadrupedgait

import "math"

const (
	StepDivisions     = 16
	GallopStdAMs      = 400.0
	GallopStdAAMs     = 300.0
	NyhabinghiSlowMs  = 820.0
	NyhabinghiVSlowMs = 1180.0
)

type GaitStandard int

const (
	StdA GaitStandard = iota + 1
	StdAA
)

type GaitRegime int

const (
	RegimeStand GaitRegime = iota
	RegimeNyhaVerySlow
	RegimeNyhaSlow
	RegimeGallop123
)

type Frame struct {
	MasterPhaseNorm float64
	StepUnit16      int
	Beat123         int
	PoodleYOffset   float64
	HeadYOffset     float64
}

func NyhabinghiGroove(phaseNorm float64, verySlow bool) float64 {
	p := phaseNorm - math.Floor(phaseNorm)
	w := 0.065
	if verySlow {
		w = 0.085
	}
	inv2 := 1.0 / (2.0 * w * w)
	a1 := math.Exp(-(p * p) * inv2)
	a2 := 0.72 * math.Exp(-math.Pow(p-0.3125, 2.0)*inv2)
	a3 := 0.90 * math.Exp(-math.Pow(p-0.6250, 2.0)*inv2)
	return math.Min(1.0, a1+a2+a3)
}

func Advance(phase *float64, std GaitStandard, reg GaitRegime, dtMs float64) Frame {
	period := 1600.0
	switch reg {
	case RegimeNyhaVerySlow:
		period = NyhabinghiVSlowMs
	case RegimeNyhaSlow:
		period = NyhabinghiSlowMs
	case RegimeGallop123:
		if std == StdAA {
			period = GallopStdAAMs
		} else {
			period = GallopStdAMs
		}
	}
	*phase = math.Mod(*phase+math.Max(0.0, dtMs)/period, 1.0)
	p := *phase
	unit16 := int(math.Floor(p*StepDivisions)) & 15
	beat := 1
	if p >= 2.0/3.0 {
		beat = 3
	} else if p >= 1.0/3.0 {
		beat = 2
	}
	y := 0.40 * math.Sin(2.0*math.Pi*p)
	if reg == RegimeGallop123 {
		y = 3.20 * (0.68*math.Sin(2.0*math.Pi*p) + 0.32*math.Sin(6.0*math.Pi*p-0.22))
	} else if reg == RegimeNyhaSlow {
		y = 1.75 * NyhabinghiGroove(p, false)
	} else if reg == RegimeNyhaVerySlow {
		y = 1.15 * NyhabinghiGroove(p, true)
	}
	return Frame{p, unit16, beat, y, y}
}
