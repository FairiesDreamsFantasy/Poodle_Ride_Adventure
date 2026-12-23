// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Acoustic Waveguide & 2D FDTD Modal Runtime (Go)

package acousticwaveguideandmodal

import "math"

const (
	WgMaxDelay = 4096
	wgMask     = WgMaxDelay - 1
	FdtdDim    = 16
)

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

func KellyLochbaumReflection(areaLeft, areaRight float64) float64 {
	a1 := clampF(areaLeft, 1.0e-6, 100.0)
	a2 := clampF(areaRight, 1.0e-6, 100.0)
	return clampF((a1-a2)/(a1+a2), -0.995, 0.995)
}

func IsFdtdCflStable(courantLambda float64) bool {
	return !math.IsNaN(courantLambda) && courantLambda > 0 && courantLambda <= 0.7071067811865476
}

type WaveguideString struct {
	buf        [WgMaxDelay]float32
	delayInt   int
	writeIdx   int
	damping    float64
	brightness float64
	allpassC   float64
	apX1, apY1 float64
	lpState    float64
}

func NewWaveguideString(sampleRateHz, freqHz, damping, brightness float64) WaveguideString {
	fs := clampF(sampleRateHz, 8000.0, 192000.0)
	f := clampF(freqHz, 27.5, fs*0.25)
	total := clampF((fs/f)-0.5, 2.0, float64(WgMaxDelay-4))
	delayInt := int(math.Floor(total))
	frac := total - float64(delayInt)
	if frac < 0.15 && delayInt > 2 {
		delayInt--
		frac += 1.0
	}
	return WaveguideString{
		delayInt:   delayInt,
		damping:    clampF(damping, 0.90, 0.9995),
		brightness: clampF(brightness, 0.05, 0.98),
		allpassC:   clampF((1.0-frac)/(1.0+frac), -0.95, 0.95),
	}
}

func (w *WaveguideString) Pluck(amplitude, pickPos float64, seed uint32) {
	if seed == 0 {
		seed = 0x2026BEEF
	}
	amp := clampF(amplitude, 0.01, 1.0)
	pickDelay := int(clampF(clampF(pickPos, 0.08, 0.92)*float64(w.delayInt), 1.0, float64(w.delayInt-1)))
	raw := make([]float64, w.delayInt)
	mean := 0.0
	for i := 0; i < w.delayInt; i++ {
		seed = seed*1664525 + 1013904223
		raw[i] = ((float64(seed>>8) / 8388608.0) - 1.0) * amp
		mean += raw[i]
	}
	mean /= math.Max(1.0, float64(w.delayInt))
	for i := 0; i < w.delayInt; i++ {
		v := raw[i] - mean
		if i >= pickDelay {
			v -= 0.72 * (raw[i-pickDelay] - mean)
		}
		w.buf[(w.writeIdx+i)&wgMask] = float32(clampF(v, -1.0, 1.0))
	}
	w.apX1, w.apY1, w.lpState = 0, 0, 0
}

func (w *WaveguideString) Tick() float64 {
	delayed := float64(w.buf[(w.writeIdx-w.delayInt)&wgMask])
	lp := w.damping * (w.brightness*delayed + (1.0-w.brightness)*w.lpState)
	w.lpState = delayed
	y := w.allpassC*lp + w.apX1 - w.allpassC*w.apY1
	if math.IsNaN(y) || math.Abs(y) < 1.0e-24 {
		y = 0
	}
	w.apX1, w.apY1 = lp, y
	w.buf[w.writeIdx] = float32(clampF(y, -1.5, 1.5))
	w.writeIdx = (w.writeIdx + 1) & wgMask
	return y
}

type FdtdMembrane struct {
	Lambda float64
	sigma  float64
	curr   [FdtdDim * FdtdDim]float64
	prev   [FdtdDim * FdtdDim]float64
	next   [FdtdDim * FdtdDim]float64
}

func NewFdtdMembrane(sampleRateHz, waveSpeedMps, gridSpacingM, dampingSigma float64) FdtdMembrane {
	fs := clampF(sampleRateHz, 8000.0, 192000.0)
	c := clampF(waveSpeedMps, 10.0, 1500.0)
	dx := clampF(gridSpacingM, 0.005, 1.0)
	return FdtdMembrane{
		Lambda: clampF((c/fs)/dx, 0.02, 0.68),
		sigma:  clampF(dampingSigma, 0.0001, 0.25),
	}
}

func (m *FdtdMembrane) Strike(gx, gy int, amplitude, radius float64) {
	amp := clampF(amplitude, -1.0, 1.0)
	r := clampF(radius, 0.75, 6.0)
	inv := 1.0 / (2.0 * r * r)
	for y := 1; y < FdtdDim-1; y++ {
		for x := 1; x < FdtdDim-1; x++ {
			dx, dy := float64(x-gx), float64(y-gy)
			idx := y*FdtdDim + x
			m.curr[idx] = clampF(m.curr[idx]+amp*math.Exp(-(dx*dx+dy*dy)*inv), -1.5, 1.5)
		}
	}
}

func (m *FdtdMembrane) StepAndSample(lx, ly int) float64 {
	lam2 := m.Lambda * m.Lambda
	invDen := 1.0 / (1.0 + m.sigma)
	for y := 1; y < FdtdDim-1; y++ {
		for x := 1; x < FdtdDim-1; x++ {
			i := y*FdtdDim + x
			lap := m.curr[i-1] + m.curr[i+1] + m.curr[i-FdtdDim] + m.curr[i+FdtdDim] - 4.0*m.curr[i]
			u := invDen * (2.0*m.curr[i] - (1.0-m.sigma)*m.prev[i] + lam2*lap)
			if math.IsNaN(u) || math.Abs(u) < 1.0e-24 {
				u = 0
			}
			m.next[i] = clampF(u, -2.0, 2.0)
		}
	}
	m.prev = m.curr
	m.curr = m.next
	if lx < 0 {
		lx = 0
	} else if lx >= FdtdDim {
		lx = FdtdDim - 1
	}
	if ly < 0 {
		ly = 0
	} else if ly >= FdtdDim {
		ly = FdtdDim - 1
	}
	return m.curr[ly*FdtdDim+lx]
}
