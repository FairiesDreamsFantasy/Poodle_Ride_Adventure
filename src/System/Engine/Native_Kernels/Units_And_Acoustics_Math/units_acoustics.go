// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Exact SI/Imperial Units & Room Cavity Acoustics Math Kernel (Go)

package unitsacoustics

import "math"

const (
	FtToMeters   = 0.3048
	LbToKg       = 0.45359237
	KelvinOffset = 273.15
	StdAtmPa     = 101325.0
)

type RoomGeometry struct {
	LengthFt, WidthFt, HeightFt            float64
	VolumeM3, SurfaceAreaM2, MeanFreePathM float64
	AxialModeXHz, AxialModeYHz, AxialModeZHz, SchroederFreqHz float64
}

func FtToM(ft float64) float64   { return ft * FtToMeters }
func MToFt(m float64) float64    { return m / FtToMeters }
func LbToKgConv(lb float64) float64 { return lb * LbToKg }
func FToC(f float64) float64     { return (f - 32.0) * (5.0 / 9.0) }

func SpeedOfSoundMps(tempC, rh float64) float64 {
	tc := math.Max(-40.0, math.Min(60.0, tempC))
	h := math.Max(0.0, math.Min(1.0, rh))
	cDry := 331.3 * math.Sqrt(1.0+tc/KelvinOffset)
	pSat := 610.94 * math.Exp((17.625*tc)/(tc+243.04))
	return cDry * (1.0 + 0.16*(h*pSat/StdAtmPa))
}

func NormalizeDegrees360(deg float64) float64 {
	d := math.Mod(deg, 360.0)
	if d < 0 {
		d += 360.0
	}
	return d
}

func BearingTo8WayIndex(deg float64) int {
	return int(math.Floor((NormalizeDegrees360(deg)+22.5)/45.0)) & 7
}

func ComputeRoomGeometry(lFt, wFt, hFt, tempC, rt60Sec float64) RoomGeometry {
	lf := math.Max(1.0, math.Min(5000.0, lFt))
	wf := math.Max(1.0, math.Min(5000.0, wFt))
	hf := math.Max(1.0, math.Min(500.0, hFt))
	lm, wm, hm := FtToM(lf), FtToM(wf), FtToM(hf)
	vol := lm * wm * hm
	area := 2.0 * (lm*wm + lm*hm + wm*hm)
	c := SpeedOfSoundMps(tempC, 0.45)
	rt := math.Max(0.05, math.Min(15.0, rt60Sec))
	return RoomGeometry{
		LengthFt: lf, WidthFt: wf, HeightFt: hf, VolumeM3: vol, SurfaceAreaM2: area,
		MeanFreePathM: 4.0 * vol / area, AxialModeXHz: c / (2 * lm),
		AxialModeYHz: c / (2 * wm), AxialModeZHz: c / (2 * hm), SchroederFreqHz: 2000.0 * math.Sqrt(rt/vol),
	}
}
