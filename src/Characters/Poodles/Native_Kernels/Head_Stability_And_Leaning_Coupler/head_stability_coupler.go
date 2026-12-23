// SPDX-License-Identifier: GPL-3.0-or-later
package headstabilitycoupler

import "math"

const (
	MaxLeanRad      = 0.6632251157578452
	CollarStiffness = 185.0
	CollarDamping   = 24.5
)

type CouplerSolution struct {
	PoodleYOffset        float64
	RiderLeanYOffset     float64
	HeadYOffset          float64
	CervicalPitchCompRad float64
	CollarTensionN       float64
}

func SolveCoupler(poodleY, leanAngleRad, riderMassKg, gallopAccelMps2 float64) CouplerSolution {
	theta := math.Max(0.0, math.Min(MaxLeanRad, leanAngleRad))
	mass := math.Max(12.0, riderMassKg)
	riderDrop := -0.48 * (1.0 - math.Cos(theta)) * (1.0 + 0.002*mass)
	gripExt := theta / MaxLeanRad
	tension := math.Max(0.0,
		CollarStiffness*(0.12*gripExt)+
			CollarDamping*(0.05*math.Sin(theta))+
			14.0*math.Abs(gallopAccelMps2)*math.Sin(theta))
	return CouplerSolution{
		PoodleYOffset:        poodleY,
		RiderLeanYOffset:     poodleY + riderDrop,
		HeadYOffset:          poodleY,
		CervicalPitchCompRad: -theta * 0.65,
		CollarTensionN:       tension,
	}
}
