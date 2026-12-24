// SPDX-License-Identifier: GPL-3.0-or-later
package groomingpompom

import "math"

type CoatStyle int

const (
	CoatClassicContinental CoatStyle = iota
	CoatLongWavyAnninne
	CoatTeddyCurl
	CoatSlenderMarigold
)

type PomPomSpec struct {
	RestRadiusCm    float64
	CurlFrequencyHz float64
	WaveAmplitudeCm float64
	SpringKNPerM    float64
	DampingRatio    float64
	RestVolumeCm3   float64
}

type SquashDeformation struct {
	ScaleX         float64
	ScaleY         float64
	ScaleZ         float64
	VolumeCm3      float64
	VolumeErrorRel float64
}

func GetSpec(style CoatStyle, baseRadiusCm float64) PomPomSpec {
	r := math.Max(1.5, math.Min(28.0, baseRadiusCm))
	v := (4.0 / 3.0) * math.Pi * r * r * r
	switch style {
	case CoatLongWavyAnninne:
		return PomPomSpec{r, 2.4, 1.65, 42.0, 0.28, v}
	case CoatTeddyCurl:
		return PomPomSpec{r, 5.6, 0.95, 68.0, 0.36, v}
	case CoatSlenderMarigold:
		return PomPomSpec{r, 4.2, 0.78, 60.0, 0.32, v}
	default:
		return PomPomSpec{r, 6.0, 1.10, 74.0, 0.38, v}
	}
}

func ConserveVolume(restRadiusCm, verticalSquash float64) SquashDeformation {
	r := math.Max(1.5, math.Min(28.0, restRadiusCm))
	sy := math.Max(0.55, math.Min(1.45, verticalSquash))
	lat := 1.0 / math.Sqrt(sy)
	vRest := (4.0 / 3.0) * math.Pi * r * r * r
	vDef := (4.0 / 3.0) * math.Pi * (r * lat) * (r * sy) * (r * lat)
	return SquashDeformation{
		ScaleX:         lat,
		ScaleY:         sy,
		ScaleZ:         lat,
		VolumeCm3:      vDef,
		VolumeErrorRel: math.Abs(vDef-vRest) / vRest,
	}
}
