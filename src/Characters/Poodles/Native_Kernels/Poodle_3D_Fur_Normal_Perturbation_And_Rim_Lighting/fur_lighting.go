// SPDX-License-Identifier: GPL-3.0-or-later
package furlighting

import "math"

type Vec3 struct{ X, Y, Z float64 }

type FurShaderSpec struct {
	CurlFreq           float64
	BumpStrength       float64
	PrimaryRoughness   float64
	SecondaryRoughness float64
	PrimaryShift       float64
	SecondaryShift     float64
	RimPower           float64
	RimGain            float64
	DiffuseWrap        float64
}

type FurSample struct {
	Diffuse, PrimarySpec, SecondarySpec, RimTerm, TotalIntensity float64
	PerturbedNormal                                            Vec3
}

func norm(v Vec3) Vec3 {
	m := math.Sqrt(v.X*v.X + v.Y*v.Y + v.Z*v.Z)
	if m < 1e-12 {
		return Vec3{0, 1, 0}
	}
	return Vec3{v.X / m, v.Y / m, v.Z / m}
}

func dot(a, b Vec3) float64 { return a.X*b.X + a.Y*b.Y + a.Z*b.Z }

func fade(t float64) float64 { return t * t * t * (t*(t*6-15) + 10) }

func hashLattice(x, y, z int32) float64 {
	h := uint32(x)*374761393 + uint32(y)*668265263 + uint32(z)*2147483647
	h = (h ^ (h >> 13)) * 1274126177
	h ^= h >> 16
	return float64(h&0x00FFFFFF) / 16777216.0
}

func valueNoise3(x, y, z float64) float64 {
	fx, fy, fz := math.Floor(x), math.Floor(y), math.Floor(z)
	ix, iy, iz := int32(fx), int32(fy), int32(fz)
	ux, uy, uz := fade(x-fx), fade(y-fy), fade(z-fz)
	x00 := hashLattice(ix, iy, iz) + ux*(hashLattice(ix+1, iy, iz)-hashLattice(ix, iy, iz))
	x10 := hashLattice(ix, iy+1, iz) + ux*(hashLattice(ix+1, iy+1, iz)-hashLattice(ix, iy+1, iz))
	x01 := hashLattice(ix, iy, iz+1) + ux*(hashLattice(ix+1, iy, iz+1)-hashLattice(ix, iy, iz+1))
	x11 := hashLattice(ix, iy+1, iz+1) + ux*(hashLattice(ix+1, iy+1, iz+1)-hashLattice(ix, iy+1, iz+1))
	y0 := x00 + uy*(x10-x00)
	y1 := x01 + uy*(x11-x01)
	return y0 + uz*(y1-y0)
}

func Fbm3(x, y, z float64, octaves int) float64 {
	s, amp, freq := 0.0, 0.5, 1.0
	if octaves < 1 {
		octaves = 1
	} else if octaves > 6 {
		octaves = 6
	}
	for i := 0; i < octaves; i++ {
		s += amp * (2.0*valueNoise3(x*freq, y*freq, z*freq) - 1.0)
		freq *= 2.03
		amp *= 0.5
	}
	return s
}

func SpecForPoodle(idx uint32) FurShaderSpec {
	switch idx {
	case 1:
		return FurShaderSpec{6.5, 0.22, 0.30, 0.52, -0.06, 0.09, 3.2, 0.34, 0.26}
	case 2:
		return FurShaderSpec{8.0, 0.18, 0.38, 0.62, -0.08, 0.10, 2.8, 0.30, 0.28}
	case 3:
		return FurShaderSpec{7.4, 0.16, 0.36, 0.58, -0.07, 0.11, 3.0, 0.32, 0.25}
	default:
		return FurShaderSpec{9.2, 0.26, 0.42, 0.68, -0.08, 0.12, 3.4, 0.38, 0.24}
	}
}

func Evaluate(spec FurShaderSpec, pos, normal, tangent, viewDir, lightDir Vec3) FurSample {
	const eps = 0.015
	f0 := Fbm3(pos.X*spec.CurlFreq, pos.Y*spec.CurlFreq, pos.Z*spec.CurlFreq, 3)
	gx := (Fbm3((pos.X+eps)*spec.CurlFreq, pos.Y*spec.CurlFreq, pos.Z*spec.CurlFreq, 3) - f0) / eps
	gy := (Fbm3(pos.X*spec.CurlFreq, (pos.Y+eps)*spec.CurlFreq, pos.Z*spec.CurlFreq, 3) - f0) / eps
	gz := (Fbm3(pos.X*spec.CurlFreq, pos.Y*spec.CurlFreq, (pos.Z+eps)*spec.CurlFreq, 3) - f0) / eps
	bn := norm(normal)
	n := norm(Vec3{bn.X - spec.BumpStrength*gx, bn.Y - spec.BumpStrength*gy, bn.Z - spec.BumpStrength*gz})
	l, v := norm(lightDir), norm(viewDir)
	h := norm(Vec3{l.X + v.X, l.Y + v.Y, l.Z + v.Z})
	wrap := math.Max(0, math.Min(0.8, spec.DiffuseWrap))
	diffuse := math.Max(0, (dot(n, l)+wrap)/(1+wrap))
	lobe := func(shift, rough float64) float64 {
		t := norm(Vec3{tangent.X + shift*n.X, tangent.Y + shift*n.Y, tangent.Z + shift*n.Z})
		tdh := math.Max(-1, math.Min(1, dot(t, h)))
		sinTh := math.Sqrt(math.Max(0, 1-tdh*tdh))
		r := math.Max(0.05, math.Min(1, rough))
		return math.Pow(sinTh, math.Max(1, 2/(r*r)-2))
	}
	s1 := 0.28 * lobe(spec.PrimaryShift, spec.PrimaryRoughness) * math.Max(0.15, diffuse)
	s2 := 0.14 * lobe(spec.SecondaryShift, spec.SecondaryRoughness) * math.Max(0.15, diffuse)
	rim := spec.RimGain * math.Pow(1-math.Max(0, math.Min(1, dot(n, v))), spec.RimPower)
	return FurSample{diffuse, s1, s2, rim, diffuse + s1 + s2 + rim, n}
}
