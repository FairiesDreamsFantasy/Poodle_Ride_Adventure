// SPDX-License-Identifier: GPL-3.0-or-later
package abigaybiomechanics

import "math"

const (
	AbigayBarkMainGain      = 0.5125
	AbigayPettingGain       = 1.040
	AbigayGallopPeriodMs    = 400.0
	AbigayEchoPrimaryMs     = 150.0
	AbigayEchoSecondaryMs   = 300.0
	AbigayDryNoseRoughness  = 0.140
)

type GaitMode int

const (
	GaitIdle GaitMode = iota
	GaitNyhabinghiVerySlow
	GaitNyhabinghiSlow
	GaitGallop123
	GaitJumpArc
)

type KineticsState struct {
	PhaseNorm          float64
	PoodleYOffset      float64
	RiderLeanYOffset   float64
	HeadYOffset        float64
	NoseMirrorRadiance float64
	Beat123            int
}

func DryNoseMirrorBRDF(cosHalfAngle float64) float64 {
	ndh := math.Max(0.0, math.Min(1.0, cosHalfAngle))
	alpha := AbigayDryNoseRoughness * AbigayDryNoseRoughness
	a2 := alpha * alpha
	denom := (ndh*ndh)*(a2-1.0) + 1.0
	ndf := a2 / (math.Pi * denom * denom)
	fresnel := 0.042 + 0.958*math.Pow(1.0-ndh, 5.0)
	return (ndf * fresnel) / (1.0 + ndf*0.08)
}

func NyhabinghiPulse(phaseNorm float64, verySlow bool) float64 {
	p := phaseNorm - math.Floor(phaseNorm)
	sigma := 0.065
	if verySlow {
		sigma = 0.085
	}
	twoVar := 2.0 * sigma * sigma
	e1 := math.Exp(-(p * p) / twoVar)
	e2 := 0.72 * math.Exp(-math.Pow(p-0.3125, 2.0)/twoVar)
	e3 := 0.90 * math.Exp(-math.Pow(p-0.6250, 2.0)/twoVar)
	return math.Max(0.0, math.Min(1.0, e1+e2+e3))
}

func (s *KineticsState) Step(mode GaitMode, dtMs, riderLeanY, cosHalfAngle float64) {
	period := 1600.0
	switch mode {
	case GaitGallop123:
		period = AbigayGallopPeriodMs
	case GaitNyhabinghiSlow:
		period = 820.0
	case GaitNyhabinghiVerySlow:
		period = 1180.0
	case GaitJumpArc:
		period = 400.0
	}
	s.PhaseNorm = math.Mod(s.PhaseNorm+math.Max(0.0, dtMs)/period, 1.0)
	s.RiderLeanYOffset = riderLeanY
	s.Beat123 = 1
	if s.PhaseNorm >= 2.0/3.0 {
		s.Beat123 = 3
	} else if s.PhaseNorm >= 1.0/3.0 {
		s.Beat123 = 2
	}

	switch mode {
	case GaitGallop123:
		s.PoodleYOffset = 3.25 * (0.68*math.Sin(2.0*math.Pi*s.PhaseNorm) + 0.32*math.Sin(6.0*math.Pi*s.PhaseNorm-0.25))
	case GaitNyhabinghiSlow:
		s.PoodleYOffset = 1.75 * NyhabinghiPulse(s.PhaseNorm, false)
	case GaitNyhabinghiVerySlow:
		s.PoodleYOffset = 1.15 * NyhabinghiPulse(s.PhaseNorm, true)
	case GaitJumpArc:
		s.PoodleYOffset = 5.0 * math.Sin(math.Pi*s.PhaseNorm)
	default:
		s.PoodleYOffset = 0.45 * math.Sin(2.0*math.Pi*s.PhaseNorm)
	}
	s.HeadYOffset = s.PoodleYOffset
	s.NoseMirrorRadiance = DryNoseMirrorBRDF(cosHalfAngle)
}
