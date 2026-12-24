// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — HD Audio Mastering, True-Peak & Dither Runtime (Go)

package hdaudiomasteringanddither

import "math"

const invSqrt2 = 0.7071067811865476

type TpdfDither struct {
	rng  uint32
	err1 float64
	err2 float64
}

func NewTpdfDither(seed uint32) TpdfDither {
	if seed == 0 {
		seed = 0x243F6A88
	}
	return TpdfDither{rng: seed}
}

func (d *TpdfDither) nextU32() uint32 {
	x := d.rng
	x ^= x << 13
	x ^= x >> 17
	x ^= x << 5
	d.rng = x
	return x
}

func (d *TpdfDither) nextTpdf() float64 {
	u1 := float64(d.nextU32()>>8) / 16777216.0
	u2 := float64(d.nextU32()>>8) / 16777216.0
	return u1 - u2
}

func (d *TpdfDither) Quantize(sample float64, bits int, noiseShaping bool) int32 {
	s := sample
	if math.IsNaN(s) || math.IsInf(s, 0) {
		s = 0
	}
	s = math.Max(-1.0, math.Min(1.0, s))
	maxI := int32(32767)
	if bits == 24 {
		maxI = 8388607
	}
	minI := -maxI - 1
	scaled := s * float64(maxI)
	if noiseShaping {
		scaled += 1.60*d.err1 - 0.65*d.err2
	}
	rounded := math.Floor(scaled + d.nextTpdf() + 0.5)
	qErr := scaled - rounded
	if math.IsNaN(qErr) || math.Abs(qErr) > 4.0 {
		qErr = 0
	}
	d.err2, d.err1 = d.err1, qErr
	if rounded > float64(maxI) {
		return maxI
	}
	if rounded < float64(minI) {
		return minI
	}
	return int32(rounded)
}

type TruePeak4xMeter struct {
	h                 [4]float64
	MaxTruePeakLinear float64
}

func (m *TruePeak4xMeter) Tick(sample float64) float64 {
	x := sample
	if math.IsNaN(x) || math.IsInf(x, 0) {
		x = 0
	}
	m.h[0], m.h[1], m.h[2], m.h[3] = m.h[1], m.h[2], m.h[3], x
	xm1, x0, x1, x2 := m.h[0], m.h[1], m.h[2], m.h[3]
	c1 := 0.5 * (x1 - xm1)
	c2 := xm1 - 2.5*x0 + 2.0*x1 - 0.5*x2
	c3 := 0.5*(x2-xm1) + 1.5*(x0-x1)
	peak := math.Abs(x0)
	for sub := 1; sub <= 3; sub++ {
		t := 0.25 * float64(sub)
		v := math.Abs(((c3*t+c2)*t+c1)*t + x0)
		if v > peak {
			peak = v
		}
	}
	if peak > m.MaxTruePeakLinear {
		m.MaxTruePeakLinear = peak
	}
	return peak
}

func (m *TruePeak4xMeter) MaxDBTP() float64 {
	if m.MaxTruePeakLinear <= 1.0e-7 {
		return -140.0
	}
	return 20.0 * math.Log10(m.MaxTruePeakLinear)
}

type MidSideImager struct {
	hpA         float64
	x1, y1      float64
	StereoWidth float64
}

func NewMidSideImager(sampleRateHz, stereoWidth, bassMonoHz float64) MidSideImager {
	fs := math.Max(8000.0, math.Min(192000.0, sampleRateHz))
	fc := math.Max(20.0, math.Min(400.0, bassMonoHz))
	rc := 1.0 / (2.0 * math.Pi * fc)
	return MidSideImager{
		hpA:         rc / (rc + 1.0/fs),
		StereoWidth: math.Max(0.0, math.Min(2.0, stereoWidth)),
	}
}

func (m *MidSideImager) ProcessSample(left, right float64) (float64, float64) {
	if math.IsNaN(left) || math.IsInf(left, 0) {
		left = 0
	}
	if math.IsNaN(right) || math.IsInf(right, 0) {
		right = 0
	}
	mid := (left + right) * invSqrt2
	sideRaw := (left - right) * invSqrt2
	sideHp := m.hpA * (m.y1 + sideRaw - m.x1)
	if math.Abs(sideHp) < 1.0e-24 {
		sideHp = 0
	}
	m.x1, m.y1 = sideRaw, sideHp
	side := sideHp * m.StereoWidth
	return math.Max(-1.5, math.Min(1.5, (mid+side)*invSqrt2)),
		math.Max(-1.5, math.Min(1.5, (mid-side)*invSqrt2))
}
