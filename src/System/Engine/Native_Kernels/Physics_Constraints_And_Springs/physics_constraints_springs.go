// SPDX-License-Identifier: GPL-3.0-or-later
// Package physsprings provides exact critical springs, RK4 oscillators, and Head Stability coupling.
package physsprings

import "math"

type Spring1D struct {
	Position     float64
	Velocity     float64
	Target       float64
	OmegaRadS    float64
	DampingRatio float64
}

func (s *Spring1D) StepCriticalExact(dt float64) {
	w := s.OmegaRadS
	if w <= 1e-6 {
		w = 12.0
	}
	x0 := s.Position - s.Target
	v0 := s.Velocity
	e := math.Exp(-w * dt)
	c2 := v0 + w*x0
	xt := (x0 + c2*dt) * e
	vt := (c2 - w*(x0+c2*dt)) * e
	s.Position = s.Target + xt
	s.Velocity = vt
}

func (s *Spring1D) StepRK4(dt float64) {
	w := s.OmegaRadS
	if w <= 1e-6 {
		w = 12.0
	}
	z := math.Max(0, s.DampingRatio)
	acc := func(x, v float64) float64 { return -2*z*w*v - w*w*x }
	x := s.Position - s.Target
	v := s.Velocity
	k1x, k1v := v, acc(x, v)
	k2x := v + 0.5*dt*k1v
	k2v := acc(x+0.5*dt*k1x, k2x)
	k3x := v + 0.5*dt*k2v
	k3v := acc(x+0.5*dt*k2x, k3x)
	k4x := v + dt*k3v
	k4v := acc(x+dt*k3x, k4x)
	s.Position = s.Target + x + (dt/6.0)*(k1x+2*k2x+2*k3x+k4x)
	s.Velocity = v + (dt/6.0)*(k1v+2*k2v+2*k3v+k4v)
}

type RiderPoodleCoupler struct {
	Lean              Spring1D
	Collar            Spring1D
	PoodleHeadYOffset float64
}

func NewRiderPoodleCoupler() *RiderPoodleCoupler {
	return &RiderPoodleCoupler{
		Lean:   Spring1D{OmegaRadS: 14.0, DampingRatio: 1.0},
		Collar: Spring1D{OmegaRadS: 18.0, DampingRatio: 1.0},
	}
}

func (c *RiderPoodleCoupler) Step(poodleRhythmY, targetRiderLeanY float64, collarGrasped bool, dt float64) {
	c.Lean.Target = targetRiderLeanY
	c.Lean.StepCriticalExact(dt)
	if collarGrasped {
		c.Collar.Target = 1.0
	} else {
		c.Collar.Target = 0.0
	}
	c.Collar.StepCriticalExact(dt)
	// Standardization "A": Poodle head remains strictly locked to poodleRhythmY
	c.PoodleHeadYOffset = poodleRhythmY
}
