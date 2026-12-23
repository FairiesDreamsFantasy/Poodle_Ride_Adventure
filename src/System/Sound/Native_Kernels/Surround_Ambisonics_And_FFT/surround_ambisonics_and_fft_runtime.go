// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Surround Ambisonics & Radix-2 FFT Runtime (Go)

package surroundambisonicsandfft

import (
	"errors"
	"math"
)

type WindowType uint32

const (
	WinRectangular WindowType = iota
	WinHann
	WinHamming
	WinBlackmanHarris
	WinFlatTop
)

type FoaFrame struct {
	W, Y, Z, X float64
}

func WindowCoeff(kind WindowType, index, length int) float64 {
	if length <= 1 || index < 0 || index >= length {
		return 1.0
	}
	p := 2.0 * math.Pi * float64(index) / float64(length-1)
	switch kind {
	case WinHann:
		return 0.5 - 0.5*math.Cos(p)
	case WinHamming:
		return 0.54 - 0.46*math.Cos(p)
	case WinBlackmanHarris:
		return 0.35875 - 0.48829*math.Cos(p) + 0.14128*math.Cos(2*p) - 0.01168*math.Cos(3*p)
	case WinFlatTop:
		return 0.21557895 - 0.41663158*math.Cos(p) + 0.277263158*math.Cos(2*p) - 0.083578947*math.Cos(3*p) + 0.006947368*math.Cos(4*p)
	default:
		return 1.0
	}
}

func FftRadix2(buf []complex128, inverse bool) error {
	n := len(buf)
	if n < 2 || (n&(n-1)) != 0 || n > 4096 {
		return errors.New("FFT length must be power of two in [2, 4096]")
	}
	j := 0
	for i := 1; i < n; i++ {
		bit := n >> 1
		for (j & bit) != 0 {
			j ^= bit
			bit >>= 1
		}
		j ^= bit
		if i < j {
			buf[i], buf[j] = buf[j], buf[i]
		}
	}

	sign := -1.0
	if inverse {
		sign = 1.0
	}
	for length := 2; length <= n; length <<= 1 {
		ang := sign * (2.0 * math.Pi / float64(length))
		wlen := complex(math.Cos(ang), math.Sin(ang))
		half := length >> 1
		for i := 0; i < n; i += length {
			w := complex(1.0, 0.0)
			for k := 0; k < half; k++ {
				u := buf[i+k]
				v := buf[i+k+half] * w
				buf[i+k] = u + v
				buf[i+k+half] = u - v
				w *= wlen
			}
		}
	}
	if inverse {
		invN := 1.0 / float64(n)
		for i := range buf {
			buf[i] = complex(real(buf[i])*invN, imag(buf[i])*invN)
		}
	}
	return nil
}

func EncodeFoa(mono, azimuthRad, elevationRad float64) FoaFrame {
	s := mono
	if math.IsNaN(s) || math.IsInf(s, 0) {
		s = 0
	}
	el := math.Max(-0.5*math.Pi, math.Min(0.5*math.Pi, elevationRad))
	cosEl := math.Cos(el)
	return FoaFrame{W: s, Y: s * math.Sin(azimuthRad) * cosEl, Z: s * math.Sin(el), X: s * math.Cos(azimuthRad) * cosEl}
}

func RotateFoa(f FoaFrame, yaw, pitch, roll float64) FoaFrame {
	cy, sy := math.Cos(yaw), math.Sin(yaw)
	cp, sp := math.Cos(pitch), math.Sin(pitch)
	cr, sr := math.Cos(roll), math.Sin(roll)

	x1 := f.X
	y1 := f.Y*cr - f.Z*sr
	z1 := f.Y*sr + f.Z*cr

	x2 := x1*cp + z1*sp
	y2 := y1
	z2 := -x1*sp + z1*cp

	return FoaFrame{W: f.W, X: x2*cy - y2*sy, Y: x2*sy + y2*cy, Z: z2}
}

func DecodeFoaRing(frame FoaFrame, speakerAzRad []float64, maxRe float64) []float64 {
	out := make([]float64, len(speakerAzRad))
	if len(speakerAzRad) == 0 {
		return out
	}
	norm := 1.0 / float64(len(speakerAzRad))
	wRe := math.Max(0.2, math.Min(1.0, maxRe))
	for i, az := range speakerAzRad {
		dot := frame.X*math.Cos(az) + frame.Y*math.Sin(az)
		val := norm * (frame.W + 2.0*wRe*dot)
		out[i] = math.Max(-2.0, math.Min(2.0, val))
	}
	return out
}
