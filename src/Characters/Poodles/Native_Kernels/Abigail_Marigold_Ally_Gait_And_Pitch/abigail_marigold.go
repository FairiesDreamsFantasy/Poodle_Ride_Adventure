// SPDX-License-Identifier: GPL-3.0-or-later
package abigailmarigold

import "math"

const (
	PettingGain       = 1.050
	GallopPeriodMs    = 300.0
	EchoPrimaryMs     = 150.0
	EchoSecondaryMs   = 300.0
	SlenderHeadAspect = 0.72
	BarkPitchHz       = 715.0
)

type State struct {
	PhaseNorm          float64
	PoodleYOffset      float64
	HeadYOffset        float64
	CoatShading        float64
	NoseMirrorRadiance float64
	Beat123            int
}

func (s *State) Step(dtMs, riderLeanY, lightDotN, cosView float64, galloping bool) {
	_ = riderLeanY
	period := 1120.0
	if galloping {
		period = GallopPeriodMs
	}
	s.PhaseNorm = math.Mod(s.PhaseNorm+math.Max(0.0, dtMs)/period, 1.0)
	s.Beat123 = 1
	if s.PhaseNorm >= 2.0/3.0 {
		s.Beat123 = 3
	} else if s.PhaseNorm >= 1.0/3.0 {
		s.Beat123 = 2
	}
	if galloping {
		s.PoodleYOffset = 3.05 * (0.65*math.Sin(2.0*math.Pi*s.PhaseNorm) + 0.35*math.Sin(6.0*math.Pi*s.PhaseNorm-0.15))
	} else {
		s.PoodleYOffset = 0.40 * math.Sin(2.0*math.Pi*s.PhaseNorm)
	}
	s.HeadYOffset = s.PoodleYOffset
	nl := math.Max(0.0, math.Min(1.0, lightDotN))
	s.CoatShading = math.Max(0.18, math.Min(1.0, 0.874*math.Pow(0.5*nl+0.5, 2.0)))
	ndh := math.Max(0.0, math.Min(1.0, cosView))
	s.NoseMirrorRadiance = 0.044 + 0.956*math.Pow(ndh, 28.0)
}
