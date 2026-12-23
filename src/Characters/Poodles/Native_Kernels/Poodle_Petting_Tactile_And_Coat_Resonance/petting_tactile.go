// SPDX-License-Identifier: GPL-3.0-or-later
package pettingtactile

import "math"

const (
	GainStdA    = 1.040
	GainAbigail = 1.050
)

type Profile int

const (
	ProfileUnknown Profile = iota
	ProfileAbigay
	ProfileAnninne
	ProfileDymond
	ProfileAbigail
)

type TactileSolver struct {
	TargetGain    float64
	DispMm        float64
	VelMmS        float64
	AffectionNorm float64
	z1, z2        float64
}

func CanonicalGain(id Profile) float64 {
	switch id {
	case ProfileAbigay, ProfileAnninne, ProfileDymond:
		return GainStdA
	case ProfileAbigail:
		return GainAbigail
	default:
		return 0.0
	}
}

func NewSolver(id Profile) *TactileSolver {
	return &TactileSolver{TargetGain: CanonicalGain(id)}
}

func (s *TactileSolver) Step(pressureN, speedMps, dtSec, fsHz float64) float64 {
	if s.TargetGain <= 0.0 || dtSec <= 0.0 {
		return 0.0
	}
	dt := math.Max(1e-6, math.Min(0.05, dtSec))
	p := math.Max(0.0, math.Min(45.0, pressureN))
	v := math.Max(0.0, math.Min(2.5, math.Abs(speedMps)))
	accel := 320.0*(p/1.65-s.DispMm) - 34.0*s.VelMmS
	s.VelMmS += accel * dt
	s.DispMm = math.Max(0.0, math.Min(28.0, s.DispMm+s.VelMmS*dt))
	excit := (v*0.48 + 0.04) * (0.3 + 0.7*(s.DispMm/18.0))
	w0 := 2.0 * math.Pi * (340.0 + 480.0*v) / math.Max(8000.0, fsHz)
	alpha := math.Sin(w0) / (2.0 * 1.45)
	norm := 1.0 / (1.0 + alpha)
	b0, a1, a2 := alpha*norm, (-2.0*math.Cos(w0))*norm, (1.0-alpha)*norm
	bp := b0*excit + s.z1
	s.z1 = -a1*bp + s.z2
	s.z2 = -b0*excit - a2*bp
	return s.TargetGain * math.Max(0.0, math.Min(1.0, math.Abs(bp)+0.28*excit))
}
