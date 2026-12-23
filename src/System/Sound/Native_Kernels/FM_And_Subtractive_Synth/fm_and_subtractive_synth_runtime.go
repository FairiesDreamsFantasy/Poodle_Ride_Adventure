// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — FM & Subtractive Synthesizer Runtime (Go)

package fmandsubtractivesynth

import "math"

type OscWave uint32

const (
	WaveSine OscWave = iota
	WaveSaw
	WaveSquare
	WaveTriangle
)

type AdsrStage uint32

const (
	AdsrIdle AdsrStage = iota
	AdsrAttack
	AdsrDecay
	AdsrSustain
	AdsrRelease
)

type SvfMode uint32

const (
	SvfLowpass SvfMode = iota
	SvfHighpass
	SvfBandpass
	SvfNotch
)

type AdsrParams struct {
	AttackS      float64
	DecayS       float64
	SustainLevel float64
	ReleaseS     float64
}

type ExponentialAdsr struct {
	fs     float64
	params AdsrParams
	Stage  AdsrStage
	Level  float64
}

func clampF(x, lo, hi float64) float64 {
	if math.IsNaN(x) || math.IsInf(x, 0) {
		return lo
	}
	if x < lo {
		return lo
	}
	if x > hi {
		return hi
	}
	return x
}

func MidiToHz(midiNote float64) float64 {
	return 440.0 * math.Pow(2.0, (clampF(midiNote, 0.0, 127.0)-69.0)/12.0)
}

func PolyBLEP(t, dt float64) float64 {
	if dt <= 0 || math.IsNaN(dt) {
		return 0
	}
	if t < dt {
		x := t / dt
		return x + x - x*x - 1.0
	}
	if t > 1.0-dt {
		x := (t - 1.0) / dt
		return x*x + x + x + 1.0
	}
	return 0
}

func NewExponentialAdsr(sampleRateHz float64, p AdsrParams) ExponentialAdsr {
	return ExponentialAdsr{
		fs: clampF(sampleRateHz, 8000.0, 192000.0),
		params: AdsrParams{
			AttackS:      clampF(p.AttackS, 0.001, 10.0),
			DecayS:       clampF(p.DecayS, 0.002, 10.0),
			SustainLevel: clampF(p.SustainLevel, 0.0, 1.0),
			ReleaseS:     clampF(p.ReleaseS, 0.003, 12.0),
		},
		Stage: AdsrIdle,
	}
}

func (a *ExponentialAdsr) GateOn() { a.Stage = AdsrAttack }
func (a *ExponentialAdsr) GateOff() {
	if a.Stage != AdsrIdle {
		a.Stage = AdsrRelease
	}
}

func (a *ExponentialAdsr) Tick() float64 {
	switch a.Stage {
	case AdsrIdle:
		a.Level = 0
	case AdsrAttack:
		a.Level += 1.0 / (a.params.AttackS * a.fs)
		if a.Level >= 1.0 {
			a.Level = 1.0
			a.Stage = AdsrDecay
		}
	case AdsrDecay:
		c := math.Exp(-4.60517 / (a.params.DecayS * a.fs))
		a.Level = a.params.SustainLevel + (a.Level-a.params.SustainLevel)*c
		if math.Abs(a.Level-a.params.SustainLevel) < 1.0e-4 {
			a.Level = a.params.SustainLevel
			a.Stage = AdsrSustain
		}
	case AdsrSustain:
		a.Level = a.params.SustainLevel
	case AdsrRelease:
		a.Level *= math.Exp(-6.90775 / (a.params.ReleaseS * a.fs))
		if a.Level < 1.0e-4 {
			a.Level = 0
			a.Stage = AdsrIdle
		}
	}
	return a.Level
}

type ZdfSvf struct {
	k, a1, a2, a3 float64
	ic1, ic2      float64
}

func (s *ZdfSvf) Configure(sampleRateHz, cutoffHz, q float64) {
	fs := clampF(sampleRateHz, 8000.0, 192000.0)
	fc := clampF(cutoffHz, 18.0, fs*0.44)
	g := math.Tan(math.Pi * fc / fs)
	s.k = 1.0 / clampF(q, 0.35, 24.0)
	s.a1 = 1.0 / (1.0 + g*(g+s.k))
	s.a2 = g * s.a1
	s.a3 = g * s.a2
}

func (s *ZdfSvf) Tick(input float64, mode SvfMode) float64 {
	v0 := input
	if math.IsNaN(v0) || math.IsInf(v0, 0) {
		v0 = 0
	}
	v3 := v0 - s.ic2
	v1 := s.a1*s.ic1 + s.a2*v3
	v2 := s.ic2 + s.a2*s.ic1 + s.a3*v3
	s.ic1 = 2.0*v1 - s.ic1
	s.ic2 = 2.0*v2 - s.ic2
	if math.Abs(s.ic1) < 1.0e-24 {
		s.ic1 = 0
	}
	if math.Abs(s.ic2) < 1.0e-24 {
		s.ic2 = 0
	}
	switch mode {
	case SvfHighpass:
		return v0 - s.k*v1 - v2
	case SvfBandpass:
		return v1
	case SvfNotch:
		return v0 - s.k*v1
	default:
		return v2
	}
}
