// SPDX-License-Identifier: GPL-3.0-or-later
// Package diurnal implements solar ephemeris, Storybook 16:00-03:00 Night Mode, and wetness.
package diurnal

import "math"

const (
	deg2Rad = math.Pi / 180.0
	rad2Deg = 180.0 / math.Pi
)

func IsStorybookNightMode(hour24, minute int) bool {
	if hour24 < 0 || hour24 > 23 || minute < 0 || minute > 59 {
		return false
	}
	return hour24 >= 16 || hour24 < 3 || (hour24 == 3 && minute == 0)
}

type SolarPosition struct {
	DeclinationDeg float64
	HourAngleDeg   float64
	ElevationDeg   float64
	AzimuthDeg     float64
	AirMass        float64
}

func ComputeSolarPosition(dayOfYear int, localSolarHour, latitudeDeg float64) SolarPosition {
	if dayOfYear < 1 {
		dayOfYear = 1
	} else if dayOfYear > 366 {
		dayOfYear = 366
	}
	lat := math.Max(-89.9, math.Min(89.9, latitudeDeg))
	decl := 23.44 * math.Sin(deg2Rad*(360.0/365.0)*float64(284+dayOfYear))
	ha := 15.0 * (localSolarHour - 12.0)
	latR, decR, haR := lat*deg2Rad, decl*deg2Rad, ha*deg2Rad
	sinEl := math.Max(-1, math.Min(1, math.Sin(latR)*math.Sin(decR)+math.Cos(latR)*math.Cos(decR)*math.Cos(haR)))
	elR := math.Asin(sinEl)
	elDeg := elR * rad2Deg
	az := 180.0
	if math.Abs(math.Cos(elR)) > 1e-6 {
		cosAz := math.Max(-1, math.Min(1, (math.Sin(decR)-sinEl*math.Sin(latR))/(math.Cos(elR)*math.Cos(latR))))
		az = math.Acos(cosAz) * rad2Deg
		if ha > 0 {
			az = 360.0 - az
		}
	}
	am := 38.0
	if elDeg > 0.5 {
		am = 1.0 / (sinEl + 0.50572*math.Pow(elDeg+6.07995, -1.6364))
	}
	return SolarPosition{decl, ha, elDeg, az, am}
}

func FogVisibilityFactor(distanceFt, densityPerFt float64, squaredExp bool) float64 {
	if distanceFt <= 0 || densityPerFt <= 0 {
		return 1.0
	}
	x := distanceFt * densityPerFt
	if squaredExp {
		return math.Exp(-(x * x))
	}
	return math.Exp(-x)
}
