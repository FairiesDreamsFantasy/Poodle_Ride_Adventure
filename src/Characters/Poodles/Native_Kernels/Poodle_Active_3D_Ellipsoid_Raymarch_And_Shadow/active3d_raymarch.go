// SPDX-License-Identifier: GPL-3.0-or-later
package active3d

import "math"

const AnninneTailRad = 0.7853981633974483

type SdfVec3 struct{ X, Y, Z float64 }

type AnatomyAssembly struct {
	TorsoRx, TorsoRy, TorsoRz float64
	HeadR, MuzzleLen          float64
	TailAngleRad              float64
	PoodleYOffset             float64
	RiderLeanYOffset          float64
	BlendK                    float64
}

func SmoothMin(a, b, k float64) float64 {
	kk := math.Max(1e-5, k)
	h := math.Max(kk-math.Abs(a-b), 0) / kk
	return math.Min(a, b) - h*h*kk*0.25
}

func SdEllipsoid(p, r SdfVec3) float64 {
	rx, ry, rz := math.Max(1e-4, r.X), math.Max(1e-4, r.Y), math.Max(1e-4, r.Z)
	k0 := math.Sqrt(math.Pow(p.X/rx, 2) + math.Pow(p.Y/ry, 2) + math.Pow(p.Z/rz, 2))
	k1 := math.Sqrt(math.Pow(p.X/(rx*rx), 2) + math.Pow(p.Y/(ry*ry), 2) + math.Pow(p.Z/(rz*rz), 2))
	if k0 < 1e-12 {
		return -math.Min(rx, math.Min(ry, rz))
	}
	return k0 * (k0 - 1) / math.Max(1e-12, k1)
}

func SdAnatomy(p SdfVec3, a AnatomyAssembly) float64 {
	dTorso := SdEllipsoid(SdfVec3{p.X, p.Y - a.PoodleYOffset, p.Z}, SdfVec3{a.TorsoRx, a.TorsoRy, a.TorsoRz})
	dHead := SdEllipsoid(SdfVec3{p.X - a.TorsoRx*0.85, p.Y - (a.PoodleYOffset + a.TorsoRy*1.15), p.Z}, SdfVec3{a.HeadR, a.HeadR * 1.06, a.HeadR * 0.94})
	dMuz := SdEllipsoid(SdfVec3{p.X - (a.TorsoRx*0.85 + a.HeadR + a.MuzzleLen*0.45), p.Y - (a.PoodleYOffset + a.TorsoRy*1.05), p.Z}, SdfVec3{a.MuzzleLen * 0.65, a.HeadR * 0.46, a.HeadR * 0.42})
	tx := -a.TorsoRx*0.95 - 0.14*math.Cos(a.TailAngleRad)
	ty := a.PoodleYOffset + a.TorsoRy*0.45 + 0.14*math.Sin(a.TailAngleRad)
	dTail := SdEllipsoid(SdfVec3{p.X - tx, p.Y - ty, p.Z}, SdfVec3{0.11, 0.11, 0.11})
	return SmoothMin(SmoothMin(SmoothMin(dTorso, dHead, a.BlendK), dMuz, a.BlendK*0.6), dTail, a.BlendK*0.5)
}
