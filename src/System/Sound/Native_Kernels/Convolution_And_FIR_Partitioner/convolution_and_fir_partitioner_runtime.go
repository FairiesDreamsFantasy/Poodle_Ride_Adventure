// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — FIR Partitioned Convolution & Image-Source IR Runtime (Go)

package convolutionandfirpartitioner

import "math"

const SpeedOfSoundMps = 343.2

func BesselI0(x float64) float64 {
	sum, term := 1.0, 1.0
	halfX := 0.5 * x
	for k := 1; k <= 25; k++ {
		r := halfX / float64(k)
		term *= r * r
		sum += term
		if term < 1.0e-12*sum {
			break
		}
	}
	return sum
}

func KaiserBeta(stopbandDB float64) float64 {
	a := math.Max(10.0, math.Min(120.0, stopbandDB))
	if a > 50.0 {
		return 0.1102 * (a - 8.7)
	}
	if a >= 21.0 {
		return 0.5842*math.Pow(a-21.0, 0.4) + 0.07886*(a-21.0)
	}
	return 0.0
}

func DesignKaiserLowpass(tapCount int, sampleRateHz, cutoffHz, stopbandDB float64) []float32 {
	if tapCount < 3 {
		tapCount = 3
	} else if tapCount > 511 {
		tapCount = 511
	}
	if (tapCount & 1) == 0 {
		tapCount--
	}
	fs := math.Max(8000.0, math.Min(192000.0, sampleRateHz))
	fc := math.Max(20.0, math.Min(fs*0.48, cutoffHz)) / fs
	beta := KaiserBeta(stopbandDB)
	invI0 := 1.0 / BesselI0(beta)
	half := 0.5 * float64(tapCount-1)

	raw := make([]float64, tapCount)
	sum := 0.0
	for i := 0; i < tapCount; i++ {
		m := float64(i) - half
		sinc := 2.0 * fc
		if math.Abs(m) >= 1.0e-9 {
			sinc = math.Sin(2.0*math.Pi*fc*m) / (math.Pi * m)
		}
		norm := m / half
		arg := 1.0 - norm*norm
		win := invI0
		if arg > 0 {
			win = BesselI0(beta*math.Sqrt(arg)) * invI0
		}
		raw[i] = sinc * win
		sum += raw[i]
	}
	out := make([]float32, tapCount)
	scale := 1.0
	if math.Abs(sum) > 1.0e-9 {
		scale = 1.0 / sum
	}
	for i, v := range raw {
		out[i] = float32(v * scale)
	}
	return out
}

type IsmTap struct {
	DelayS    float64
	Amplitude float64
	Order     int
}

func absInt(v int) int {
	if v < 0 {
		return -v
	}
	return v
}

func ComputeIsmReflections(dims [3]float64, abs6 [6]float64, src, dst [3]float64, maxOrder int) []IsmTap {
	lx := math.Max(2.0, math.Min(120.0, dims[0]))
	ly := math.Max(2.0, math.Min(120.0, dims[1]))
	lz := math.Max(2.0, math.Min(40.0, dims[2]))
	if maxOrder < 0 {
		maxOrder = 0
	} else if maxOrder > 3 {
		maxOrder = 3
	}
	var r [6]float64
	for i := 0; i < 6; i++ {
		a := math.Max(0.01, math.Min(0.99, abs6[i]))
		r[i] = math.Sqrt(math.Max(0.01, math.Min(0.99, 1.0-a)))
	}
	taps := make([]IsmTap, 0, 64)
	for nx := -maxOrder; nx <= maxOrder; nx++ {
		for ny := -maxOrder; ny <= maxOrder; ny++ {
			for nz := -maxOrder; nz <= maxOrder; nz++ {
				ord := absInt(nx) + absInt(ny) + absInt(nz)
				if ord > maxOrder {
					continue
				}
				ix := float64(nx)*lx + src[0]
				if (nx & 1) != 0 {
					ix = float64(nx+1)*lx - src[0]
				}
				iy := float64(ny)*ly + src[1]
				if (ny & 1) != 0 {
					iy = float64(ny+1)*ly - src[1]
				}
				iz := float64(nz)*lz + src[2]
				if (nz & 1) != 0 {
					iz = float64(nz+1)*lz - src[2]
				}
				dist := math.Max(0.25, math.Sqrt((ix-dst[0])*(ix-dst[0])+(iy-dst[1])*(iy-dst[1])+(iz-dst[2])*(iz-dst[2])))
				bx0 := absInt(nx-boolInt(nx > 0))/2 + boolInt(nx < 0)
				by0 := absInt(ny-boolInt(ny > 0))/2 + boolInt(ny < 0)
				bz0 := absInt(nz-boolInt(nz > 0))/2 + boolInt(nz < 0)
				gain := math.Pow(r[0], float64(bx0)) * math.Pow(r[1], float64(absInt(nx)-bx0)) *
					math.Pow(r[2], float64(by0)) * math.Pow(r[3], float64(absInt(ny)-by0)) *
					math.Pow(r[4], float64(bz0)) * math.Pow(r[5], float64(absInt(nz)-bz0)) / dist
				taps = append(taps, IsmTap{DelayS: dist / SpeedOfSoundMps, Amplitude: math.Max(0.0, math.Min(2.0, gain)), Order: ord})
			}
		}
	}
	return taps
}

func boolInt(b bool) int {
	if b {
		return 1
	}
	return 0
}
