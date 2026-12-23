// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Spatial HRTF & Dynamic Echo Runtime (Go)

package spatialhrtfandecho

import "math"

const (
	SpeedOfSoundMps = 343.2
	HeadRadiusM     = 0.0875
	MinRefDistanceM = 1.0
	MaxDistanceM    = 10000.0
)

type DistanceModel uint32

const (
	DistInverse DistanceModel = iota
	DistLinear
	DistExponential
)

type EchoCharacter uint32

const (
	EchoCharAbigay EchoCharacter = iota
	EchoCharAnninneAmelia
	EchoCharDymond
	EchoCharAbigail
)

type EchoArea uint32

const (
	AreaFoyerGrand EchoArea = iota
	AreaChamberIndoor
	AreaPorchSemiOpen
	AreaGardenOpen
	AreaDryBypass
)

type Vec3 struct{ X, Y, Z float64 }

func (a Vec3) Sub(b Vec3) Vec3   { return Vec3{a.X - b.X, a.Y - b.Y, a.Z - b.Z} }
func (a Vec3) Dot(b Vec3) float64 { return a.X*b.X + a.Y*b.Y + a.Z*b.Z }
func (a Vec3) Cross(b Vec3) Vec3 {
	return Vec3{a.Y*b.Z - a.Z*b.Y, a.Z*b.X - a.X*b.Z, a.X*b.Y - a.Y*b.X}
}
func (a Vec3) Normalize(fallback Vec3) Vec3 {
	lsq := a.Dot(a)
	if math.IsNaN(lsq) || math.IsInf(lsq, 0) || lsq < 1.0e-12 {
		return fallback
	}
	inv := 1.0 / math.Sqrt(lsq)
	return Vec3{a.X * inv, a.Y * inv, a.Z * inv}
}

type EchoProfile struct {
	Enabled            bool
	PrimaryDelayMs     float64
	SecondaryDelayMs   float64
	PrimaryGain        float64
	SecondaryGain      float64
	Feedback           float64
	HighDampingCutoffHz float64
}

type SpatialSolution struct {
	DistanceM       float64
	AzimuthRad      float64
	ElevationRad    float64
	DistanceGain    float64
	ItdSeconds      float64
	StereoLeftGain  float64
	StereoRightGain float64
	DopplerRatio    float64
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

func DistanceAttenuation(distM, refDist, maxDist, rolloff float64, model DistanceModel) float64 {
	r := clampF(refDist, MinRefDistanceM, MaxDistanceM)
	m := clampF(maxDist, r+1.0, MaxDistanceM*10.0)
	k := clampF(rolloff, 0.0, 10.0)
	d := r
	if !math.IsNaN(distM) && !math.IsInf(distM, 0) {
		d = clampF(math.Abs(distM), r, m)
	}
	switch model {
	case DistLinear:
		return clampF(1.0-k*((d-r)/math.Max(m-r, 1.0e-6)), 0.0, 1.0)
	case DistExponential:
		return clampF(math.Pow(d/r, -k), 0.0, 1.0)
	default:
		return clampF(r/math.Max(r+k*(d-r), 1.0e-6), 0.0, 1.0)
	}
}

func WoodworthITD(azimuthRad float64) float64 {
	az := clampF(azimuthRad, -math.Pi, math.Pi)
	absAz := math.Abs(az)
	theta := absAz
	if absAz > 0.5*math.Pi {
		theta = math.Pi - absAz
	}
	itd := (HeadRadiusM / SpeedOfSoundMps) * (theta + math.Sin(theta))
	if az < 0 {
		return -itd
	}
	return itd
}

func ResolveEchoProfile(charID EchoCharacter, area EchoArea) EchoProfile {
	pMs, sMs := 150.0, 300.0
	if charID == EchoCharAnninneAmelia {
		pMs, sMs = 120.0, 250.0
	}
	switch area {
	case AreaFoyerGrand:
		return EchoProfile{true, pMs, sMs, 0.34, 0.21, 0.26, 4600.0}
	case AreaChamberIndoor:
		return EchoProfile{true, pMs, sMs, 0.24, 0.13, 0.18, 3800.0}
	case AreaPorchSemiOpen:
		return EchoProfile{true, pMs, sMs, 0.14, 0.07, 0.09, 3100.0}
	case AreaGardenOpen:
		return EchoProfile{true, pMs, sMs, 0.08, 0.03, 0.04, 2500.0}
	default:
		return EchoProfile{false, pMs, sMs, 0.0, 0.0, 0.0, 8000.0}
	}
}

func SolveSpatial(
	lPos, lFwd, lUp, lVel, sPos, sVel Vec3,
	refDist, maxDist, rolloff float64,
	model DistanceModel,
) SpatialSolution {
	fwd := lFwd.Normalize(Vec3{0, 0, -1})
	up := lUp.Normalize(Vec3{0, 1, 0})
	right := fwd.Cross(up).Normalize(Vec3{1, 0, 0})
	rel := sPos.Sub(lPos)
	dist := math.Sqrt(rel.Dot(rel))
	lx, ly, lz := rel.Dot(right), rel.Dot(up), rel.Dot(fwd)
	az, el := 0.0, 0.0
	if dist > 1.0e-6 {
		az = math.Atan2(lx, lz)
		el = math.Atan2(ly, math.Hypot(lx, lz))
	}
	dg := DistanceAttenuation(dist, refDist, maxDist, rolloff, model)
	s := math.Sin(az)
	ildL := clampF(0.74-0.26*s, 0.35, 1.0)
	ildR := clampF(0.74+0.26*s, 0.35, 1.0)
	panAngle := (clampF(s, -1.0, 1.0) + 1.0) * 0.25 * math.Pi
	doppler := 1.0
	if dist > 1.0e-4 {
		dir := Vec3{rel.X / dist, rel.Y / dist, rel.Z / dist}
		vs := clampF(sVel.Dot(dir), -80.0, 80.0)
		vd := clampF(lVel.Dot(dir), -80.0, 80.0)
		doppler = clampF((SpeedOfSoundMps+vd)/math.Max(SpeedOfSoundMps+vs, 40.0), 0.5, 2.0)
	}
	return SpatialSolution{
		DistanceM:       dist,
		AzimuthRad:      az,
		ElevationRad:    el,
		DistanceGain:    dg,
		ItdSeconds:      WoodworthITD(az),
		StereoLeftGain:  math.Cos(panAngle) * dg * ildL,
		StereoRightGain: math.Sin(panAngle) * dg * ildR,
		DopplerRatio:    doppler,
	}
}
