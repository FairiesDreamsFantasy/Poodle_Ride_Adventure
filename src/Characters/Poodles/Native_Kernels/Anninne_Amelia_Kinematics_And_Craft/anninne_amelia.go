// SPDX-License-Identifier: GPL-3.0-or-later
package anninneamelia

import "math"

const (
	TailStanceDeg   = 45.0
	PettingGain     = 1.040
	GallopPeriodMs  = 400.0
	EchoPrimaryMs   = 120.0
	EchoSecondaryMs = 250.0
	PawPadHex       = uint32(0xB83A14)
	ShinyTanHex     = uint32(0xD2A072)
)

type CraftState struct {
	PhaseNorm            float64
	PoodleYOffset        float64
	RiderLeanYOffset     float64
	HeadYOffset          float64
	TailAngleDeg         float64
	WavyHairDisplacement float64
	NoseMirrorRadiance   float64
	Beat123              int
}

func WavyHairHarmonic(strandU, phaseRad, windVel float64) float64 {
	u := math.Max(0.0, math.Min(1.0, strandU))
	env := u * u * (1.25 - 0.25*u)
	h1 := math.Sin(5.0*math.Pi*u - phaseRad)
	h2 := 0.48 * math.Sin(10.0*math.Pi*u-1.4*phaseRad+0.35)
	h3 := 0.22 * math.Cos(15.0*math.Pi*u-2.1*phaseRad)
	return env * (0.45 + 0.12*math.Abs(windVel)) * (h1 + h2 + h3)
}

func (s *CraftState) Step(dtMs, riderLeanY, windVel, cosView float64, galloping bool) {
	period := 1200.0
	if galloping {
		period = GallopPeriodMs
	}
	s.PhaseNorm = math.Mod(s.PhaseNorm+math.Max(0.0, dtMs)/period, 1.0)
	s.RiderLeanYOffset = riderLeanY
	s.Beat123 = 1
	if s.PhaseNorm >= 2.0/3.0 {
		s.Beat123 = 3
	} else if s.PhaseNorm >= 1.0/3.0 {
		s.Beat123 = 2
	}
	phaseRad := 2.0 * math.Pi * s.PhaseNorm
	if galloping {
		s.PoodleYOffset = 3.15 * (0.70*math.Sin(phaseRad) + 0.30*math.Sin(3.0*phaseRad))
	} else {
		s.PoodleYOffset = 0.42 * math.Sin(phaseRad)
	}
	s.HeadYOffset = s.PoodleYOffset
	s.TailAngleDeg = TailStanceDeg
	s.WavyHairDisplacement = WavyHairHarmonic(0.75, phaseRad, windVel)
	ndh := math.Max(0.0, math.Min(1.0, cosView))
	s.NoseMirrorRadiance = 0.045 + 0.955*math.Pow(ndh, 28.0)
}
