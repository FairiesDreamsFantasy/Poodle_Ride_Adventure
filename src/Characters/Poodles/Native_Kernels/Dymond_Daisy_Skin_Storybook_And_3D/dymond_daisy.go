// SPDX-License-Identifier: GPL-3.0-or-later
package dymonddaisy

import "math"

const (
	YellowUndertoneWeight = 0.1000
	PettingGain           = 1.040
	WarmBarkHz            = 590.0
	DymondPoodleID        = uint32(3)
)

type StorybookZone int

const (
	ZoneWandasWarpHouse StorybookZone = iota
	ZoneDecisionZone
	ZoneStorybookCourse
)

type StorybookState struct {
	CurrentPoodleID    uint32
	SavedPriorPoodleID uint32
	HasAutoSwitched    bool
	Zone               StorybookZone
	PoodleYOffset      float64
	HeadYOffset        float64
}

func srgbToLinear(c float64) float64 {
	x := math.Max(0.0, math.Min(1.0, c))
	if x <= 0.04045 {
		return x / 12.92
	}
	return math.Pow((x+0.055)/1.055, 2.4)
}

func linearToSrgb(l float64) float64 {
	x := math.Max(0.0, math.Min(1.0, l))
	if x <= 0.0031308 {
		return 12.92 * x
	}
	return 1.055*math.Pow(x, 1.0/2.4) - 0.055
}

func BlendYellowUndertone(r, g, b float64) (float64, float64, float64) {
	w := YellowUndertoneWeight
	yr := srgbToLinear(248.0 / 255.0)
	yg := srgbToLinear(224.0 / 255.0)
	yb := srgbToLinear(140.0 / 255.0)
	return linearToSrgb((1.0-w)*srgbToLinear(r) + w*yr),
		linearToSrgb((1.0-w)*srgbToLinear(g) + w*yg),
		linearToSrgb((1.0-w)*srgbToLinear(b) + w*yb)
}

func (s *StorybookState) Transition(target StorybookZone) {
	if target == ZoneDecisionZone {
		s.Zone = ZoneDecisionZone
		return
	}
	if target == ZoneStorybookCourse {
		if !s.HasAutoSwitched && s.CurrentPoodleID != DymondPoodleID {
			s.SavedPriorPoodleID = s.CurrentPoodleID
			s.CurrentPoodleID = DymondPoodleID
			s.HasAutoSwitched = true
		}
		s.Zone = ZoneStorybookCourse
		return
	}
	if target == ZoneWandasWarpHouse {
		if s.HasAutoSwitched {
			s.CurrentPoodleID = s.SavedPriorPoodleID
			s.HasAutoSwitched = false
		}
		s.Zone = ZoneWandasWarpHouse
	}
}
