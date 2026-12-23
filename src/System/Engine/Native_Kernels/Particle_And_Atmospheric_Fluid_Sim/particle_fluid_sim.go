// SPDX-License-Identifier: GPL-3.0-or-later
// Package particlesim implements a fixed-capacity atmospheric particle pool.
package particlesim

import "math"

const GravityFPS2 = 32.174

type Particle struct {
	X, Y, Z, Vx, Vy, Vz float64
	Age, Life           float64
	Drag, Buoyancy      float64
	Alpha               float64
	Active              bool
}

type Pool struct {
	Items       []Particle
	Cursor      int
	ActiveCount int
}

func NewPool(cap int) *Pool {
	if cap < 16 {
		cap = 16
	}
	if cap > 256 {
		cap = 256
	}
	return &Pool{Items: make([]Particle, cap)}
}

func (p *Pool) Spawn(x, y, z, vx, vy, vz, life float64) {
	if life <= 1e-6 {
		return
	}
	n := len(p.Items)
	slot := p.Cursor
	for i := 0; i < n; i++ {
		idx := (p.Cursor + i) % n
		if !p.Items[idx].Active {
			slot = idx
			break
		}
	}
	p.Items[slot] = Particle{x, y, z, vx, vy, vz, 0, life, 1.45, GravityFPS2 * 0.68, 1.0, true}
	p.Cursor = (slot + 1) % n
}

func (p *Pool) Step(dt float64) int {
	alive := 0
	for i := range p.Items {
		it := &p.Items[i]
		if !it.Active {
			continue
		}
		it.Age += dt
		if it.Age >= it.Life {
			it.Active = false
			it.Alpha = 0
			continue
		}
		it.Vx += (-it.Drag * it.Vx) * dt
		it.Vy += (-it.Drag * it.Vy) * dt
		it.Vz += (-it.Drag*it.Vz + (it.Buoyancy - GravityFPS2)) * dt
		it.X += it.Vx * dt
		it.Y += it.Vy * dt
		it.Z += it.Vz * dt
		if it.Z < 0 {
			it.Z = 0
			if it.Vz < 0 {
				it.Vz *= -0.25
			}
		}
		t := it.Age / it.Life
		if t < 0.15 {
			it.Alpha = t / 0.15
		} else {
			it.Alpha = math.Max(0, 1.0-(t-0.15)/0.85)
		}
		alive++
	}
	p.ActiveCount = alive
	return alive
}
