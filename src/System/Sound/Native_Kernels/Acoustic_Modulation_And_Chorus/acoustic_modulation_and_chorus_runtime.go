// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Acoustic Modulation, Chorus & Hilbert Shifter Runtime (Go)

package acousticmodulationandchorus

import "math"

var (
	hilbertPolesI = [4]float64{0.6923878, 0.9360654322959, 0.9882295226860, 0.9987488452737}
	hilbertPolesQ = [4]float64{0.4021921162426, 0.8561710882420, 0.9722909545651, 0.9952884791278}
)

type Allpass1P struct {
	A      float64
	x1, y1 float64
}

func (ap *Allpass1P) Tick(x float64) float64 {
	y := ap.A*x + ap.x1 - ap.A*ap.y1
	if math.IsNaN(y) || math.Abs(y) < 1.0e-24 {
		y = 0
	}
	ap.x1, ap.y1 = x, y
	return y
}

type Phaser6 struct {
	fs        float64
	LfoRateHz float64
	lfoPhase  float64
	minHz     float64
	maxHz     float64
	feedback  float64
	wetMix    float64
	lastOut   float64
	stages    [6]Allpass1P
}

func NewPhaser6(fs, lfoRateHz, minHz, maxHz, feedback, wetMix float64) Phaser6 {
	sr := math.Max(8000.0, math.Min(192000.0, fs))
	lo := math.Max(80.0, math.Min(4000.0, minHz))
	hi := math.Max(lo+50.0, math.Min(sr*0.40, maxHz))
	return Phaser6{
		fs:        sr,
		LfoRateHz: math.Max(0.05, math.Min(10.0, lfoRateHz)),
		minHz:     lo,
		maxHz:     hi,
		feedback:  math.Max(-0.82, math.Min(0.82, feedback)),
		wetMix:    math.Max(0.0, math.Min(1.0, wetMix)),
	}
}

func (p *Phaser6) Tick(input float64) float64 {
	x := input
	if math.IsNaN(x) || math.IsInf(x, 0) {
		x = 0
	}
	lfo := 0.5 * (1.0 + math.Sin(p.lfoPhase))
	fc := p.minHz * math.Pow(p.maxHz/p.minHz, lfo)
	t := math.Tan(math.Pi * fc / p.fs)
	a := math.Max(-0.995, math.Min(0.995, (1.0-t)/(1.0+t)))
	sig := math.Max(-2.0, math.Min(2.0, x+p.feedback*p.lastOut))
	for i := range p.stages {
		p.stages[i].A = a
		sig = p.stages[i].Tick(sig)
	}
	p.lastOut = sig
	p.lfoPhase = math.Mod(p.lfoPhase+2.0*math.Pi*p.LfoRateHz/p.fs, 2.0*math.Pi)
	return math.Max(-1.5, math.Min(1.5, x*(1.0-0.5*p.wetMix)+sig*(0.5*p.wetMix)))
}

type HilbertShifter struct {
	fs      float64
	ShiftHz float64
	phase   float64
	delayI  float64
	branchI [4]Allpass1P
	branchQ [4]Allpass1P
}

func NewHilbertShifter(fs, shiftHz float64) HilbertShifter {
	hs := HilbertShifter{
		fs:      math.Max(8000.0, math.Min(192000.0, fs)),
		ShiftHz: math.Max(-2000.0, math.Min(2000.0, shiftHz)),
	}
	for i := 0; i < 4; i++ {
		hs.branchI[i].A = hilbertPolesI[i]
		hs.branchQ[i].A = hilbertPolesQ[i]
	}
	return hs
}

func (h *HilbertShifter) Tick(input float64) float64 {
	x := input
	if math.IsNaN(x) || math.IsInf(x, 0) {
		x = 0
	}
	si, sq := x, x
	for i := 0; i < 4; i++ {
		si = h.branchI[i].Tick(si)
		sq = h.branchQ[i].Tick(sq)
	}
	alignedI := h.delayI
	h.delayI = si
	out := alignedI*math.Cos(h.phase) - sq*math.Sin(h.phase)
	h.phase += 2.0 * math.Pi * h.ShiftHz / h.fs
	if h.phase >= 2.0*math.Pi {
		h.phase -= 2.0 * math.Pi
	} else if h.phase < 0 {
		h.phase += 2.0 * math.Pi
	}
	return math.Max(-1.5, math.Min(1.5, out))
}
