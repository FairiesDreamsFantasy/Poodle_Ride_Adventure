// SPDX-License-Identifier: GPL-3.0-or-later
package pablobounds

import "math"

const (
	BodyHeightFt    = 4.0
	HatCenterYFt    = 4.2
	HatHeightFt     = 0.5
	HatBrimRadiusFt = 1.2
	SkinColorRGB    = uint32(0x8D5524)
)

type PabloBoundsReport struct {
	TotalHeightFt     float64
	MaxBrimDiameterFt float64
	TotalVolumeFt3    float64
	CenterOfMassYFt   float64
	FitsUnderLintel   bool
}

func ComputeBounds(uniformScale, lintelHeightFt float64) PabloBoundsReport {
	s := math.Max(0.1, uniformScale)
	totalH := (HatCenterYFt + HatHeightFt*0.5) * s
	brimD := (HatBrimRadiusFt * 2.0) * s

	r1 := 0.8 * s
	r2 := 1.2 * s
	hh := 0.5 * s
	hatV := (math.Pi * hh / 3.0) * (r1*r1 + r1*r2 + r2*r2)
	bodyV := (4.0 + 1.05*2.0*1.05 + 1.1*1.0*1.1) * s * s * s

	return PabloBoundsReport{
		TotalHeightFt:     totalH,
		MaxBrimDiameterFt: brimD,
		TotalVolumeFt3:    bodyV + hatV,
		CenterOfMassYFt:   1.98 * s,
		FitsUnderLintel:   totalH <= lintelHeightFt,
	}
}

func VerifyConstants() bool {
	return math.Abs(BodyHeightFt-4.0) <= 1e-9 &&
		math.Abs(HatBrimRadiusFt-1.2) <= 1e-9 &&
		SkinColorRGB == 0x8D5524
}
