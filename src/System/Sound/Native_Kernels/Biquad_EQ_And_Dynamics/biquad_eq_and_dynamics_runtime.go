// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Biquad EQ & Dynamics Runtime (Go)

package biquadeqanddynamics

import "math"

var IsoBandHz = [10]float64{
	31.5, 63.0, 125.0, 250.0, 500.0, 1000.0, 2000.0, 4000.0, 8000.0, 16000.0,
}

type BiquadType uint32

const (
	BQLLowpass BiquadType = iota
	BQHighpass
	BQBandpassSkirt
	BQBandpassPeak
	BQNotch
	BQAllpass
	BQPeaking
	BQLowShelf
	BQHighShelf
)

type BiquadCoeffs struct {
	B0, B1, B2, A1, A2 float64
}

type BiquadFilter struct {
	C      BiquadCoeffs
	z1, z2 float64
}

type BodePoint struct {
	FreqHz    float64
	MagLinear float64
	MagDB     float64
	PhaseRad  float64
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

func DBToLinear(db float64) float64 {
	if math.IsNaN(db) || math.IsInf(db, 0) {
		return 0
	}
	return math.Pow(10.0, clampF(db, -144.0, 48.0)/20.0)
}

func LinearToDB(lin float64) float64 {
	if math.IsNaN(lin) || math.IsInf(lin, 0) || lin <= 1.0e-7 {
		return -140.0
	}
	return 20.0 * math.Log10(lin)
}

func DesignBiquad(kind BiquadType, sampleRateHz, freqHz, qOrSlope, gainDB float64) BiquadCoeffs {
	fs := clampF(sampleRateHz, 8000.0, 192000.0)
	f0 := clampF(freqHz, 10.0, fs*0.485)
	q := clampF(qOrSlope, 0.1, 40.0)
	gdb := clampF(gainDB, -36.0, 36.0)

	w0 := 2.0 * math.Pi * f0 / fs
	cosw := math.Cos(w0)
	sinw := math.Sin(w0)
	alpha := sinw / (2.0 * q)
	a := math.Pow(10.0, gdb/40.0)

	var b0, b1, b2, a0, a1, a2 float64
	switch kind {
	case BQLLowpass:
		b0, b1, b2 = (1-cosw)*0.5, 1-cosw, (1-cosw)*0.5
		a0, a1, a2 = 1+alpha, -2*cosw, 1-alpha
	case BQHighpass:
		b0, b1, b2 = (1+cosw)*0.5, -(1 + cosw), (1+cosw)*0.5
		a0, a1, a2 = 1+alpha, -2*cosw, 1-alpha
	case BQBandpassSkirt:
		b0, b1, b2 = sinw*0.5, 0, -sinw*0.5
		a0, a1, a2 = 1+alpha, -2*cosw, 1-alpha
	case BQBandpassPeak:
		b0, b1, b2 = alpha, 0, -alpha
		a0, a1, a2 = 1+alpha, -2*cosw, 1-alpha
	case BQNotch:
		b0, b1, b2 = 1, -2*cosw, 1
		a0, a1, a2 = 1+alpha, -2*cosw, 1-alpha
	case BQAllpass:
		b0, b1, b2 = 1-alpha, -2*cosw, 1+alpha
		a0, a1, a2 = 1+alpha, -2*cosw, 1-alpha
	case BQPeaking:
		b0, b1, b2 = 1+alpha*a, -2*cosw, 1-alpha*a
		a0, a1, a2 = 1+alpha/a, -2*cosw, 1-alpha/a
	case BQLowShelf:
		s := clampF(qOrSlope, 0.1, 4.0)
		beta := sinw * 0.5 * math.Sqrt((a+1.0/a)*(1.0/s-1.0)+2.0)
		k := 2.0 * math.Sqrt(a) * beta
		b0 = a * ((a + 1) - (a-1)*cosw + k)
		b1 = 2 * a * ((a - 1) - (a+1)*cosw)
		b2 = a * ((a + 1) - (a-1)*cosw - k)
		a0 = (a + 1) + (a-1)*cosw + k
		a1 = -2 * ((a - 1) + (a+1)*cosw)
		a2 = (a + 1) + (a-1)*cosw - k
	case BQHighShelf:
		s := clampF(qOrSlope, 0.1, 4.0)
		beta := sinw * 0.5 * math.Sqrt((a+1.0/a)*(1.0/s-1.0)+2.0)
		k := 2.0 * math.Sqrt(a) * beta
		b0 = a * ((a + 1) + (a-1)*cosw + k)
		b1 = -2 * a * ((a - 1) + (a+1)*cosw)
		b2 = a * ((a + 1) + (a-1)*cosw - k)
		a0 = (a + 1) - (a-1)*cosw + k
		a1 = 2 * ((a - 1) - (a+1)*cosw)
		a2 = (a + 1) - (a-1)*cosw - k
	}
	if math.Abs(a0) < 1.0e-12 || math.IsNaN(a0) {
		return BiquadCoeffs{B0: 1}
	}
	return BiquadCoeffs{B0: b0 / a0, B1: b1 / a0, B2: b2 / a0, A1: a1 / a0, A2: a2 / a0}
}

func (f *BiquadFilter) Tick(input float64) float64 {
	x := input
	if math.IsNaN(x) || math.IsInf(x, 0) {
		x = 0
	}
	y := f.C.B0*x + f.z1
	nz1 := f.C.B1*x - f.C.A1*y + f.z2
	nz2 := f.C.B2*x - f.C.A2*y
	if math.IsNaN(y) || math.Abs(y) < 1.0e-24 {
		y = 0
	}
	if math.IsNaN(nz1) || math.Abs(nz1) < 1.0e-24 {
		nz1 = 0
	}
	if math.IsNaN(nz2) || math.Abs(nz2) < 1.0e-24 {
		nz2 = 0
	}
	f.z1, f.z2 = nz1, nz2
	return y
}

func EvaluateBode(c BiquadCoeffs, sampleRateHz, freqHz float64) BodePoint {
	fs := clampF(sampleRateHz, 8000.0, 192000.0)
	f := clampF(freqHz, 1.0, fs*0.499)
	w := 2.0 * math.Pi * f / fs
	nRe := c.B0 + c.B1*math.Cos(w) + c.B2*math.Cos(2*w)
	nIm := -(c.B1*math.Sin(w) + c.B2*math.Sin(2*w))
	dRe := 1.0 + c.A1*math.Cos(w) + c.A2*math.Cos(2*w)
	dIm := -(c.A1*math.Sin(w) + c.A2*math.Sin(2*w))
	dSq := math.Max(dRe*dRe+dIm*dIm, 1.0e-18)
	hRe := (nRe*dRe + nIm*dIm) / dSq
	hIm := (nIm*dRe - nRe*dIm) / dSq
	mag := math.Hypot(hRe, hIm)
	return BodePoint{FreqHz: f, MagLinear: mag, MagDB: LinearToDB(mag), PhaseRad: math.Atan2(hIm, hRe)}
}

func SoftKneeGainReductionDB(inDB, threshDB, ratio, kneeDB float64) float64 {
	r := clampF(ratio, 1.0, 100.0)
	k := clampF(kneeDB, 0.0, 24.0)
	over := inDB - clampF(threshDB, -60.0, 0.0)
	slope := 1.0 - 1.0/r
	if k <= 0.001 {
		if over <= 0 {
			return 0
		}
		return over * slope
	}
	half := 0.5 * k
	if over <= -half {
		return 0
	}
	if over >= half {
		return over * slope
	}
	x := over + half
	return (slope * x * x) / (2.0 * k)
}
