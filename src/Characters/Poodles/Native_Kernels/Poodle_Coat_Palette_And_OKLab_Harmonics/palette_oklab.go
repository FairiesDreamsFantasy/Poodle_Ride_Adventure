// SPDX-License-Identifier: GPL-3.0-or-later
package paletteoklab

import "math"

type Rgb struct{ R, G, B float64 }
type Oklab struct{ L, A, B float64 }

func SrgbToLinear(c float64) float64 {
	x := math.Max(0, math.Min(1, c))
	if x <= 0.04045 {
		return x / 12.92
	}
	return math.Pow((x+0.055)/1.055, 2.4)
}

func LinearToSrgb(l float64) float64 {
	x := math.Max(0, math.Min(1, l))
	if x <= 0.0031308 {
		return 12.92 * x
	}
	return 1.055*math.Pow(x, 1.0/2.4) - 0.055
}

func SrgbToOklab(c Rgb) Oklab {
	r, g, b := SrgbToLinear(c.R), SrgbToLinear(c.G), SrgbToLinear(c.B)
	l := math.Cbrt(0.4122214708*r + 0.5363325363*g + 0.0514459929*b)
	m := math.Cbrt(0.2119034982*r + 0.6806995451*g + 0.1073969566*b)
	s := math.Cbrt(0.0883024619*r + 0.2817188376*g + 0.6299787005*b)
	return Oklab{
		0.2104542553*l + 0.7936177850*m - 0.0040720468*s,
		1.9779984951*l - 2.4285922050*m + 0.4505937099*s,
		0.0259040371*l + 0.7827717662*m - 0.8086757660*s,
	}
}

func IsNightWellnessHour(hour24 int) bool {
	h := ((hour24 % 24) + 24) % 24
	return h >= 16 || h < 3
}
