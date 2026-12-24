// SPDX-License-Identifier: GPL-3.0-or-later
package spherical3d

import (
	"math"
	"sort"
)

type PartKind int

const (
	PartTorso PartKind = iota
	PartCranium
	PartPomPom
	PartPaw
	PartTail45
	PartDryNose
	PartCharm
)

type Vec3 struct {
	X, Y, Z float64
}

func (v Vec3) Dot(o Vec3) float64 {
	return v.X*o.X + v.Y*o.Y + v.Z*o.Z
}

func (v Vec3) Normalized() Vec3 {
	l2 := v.Dot(v)
	if l2 <= 1e-18 {
		return Vec3{0, 1, 0}
	}
	inv := 1.0 / math.Sqrt(l2)
	return Vec3{v.X * inv, v.Y * inv, v.Z * inv}
}

type SphereNode struct {
	Kind        PartKind
	LocalCenter Vec3
	Radii       Vec3
	R, G, B     float64
	Roughness   float64
}

type ProjectedSphere struct {
	Kind     PartKind
	ScreenX  float64
	ScreenY  float64
	Rx, Ry   float64
	Depth    float64
	OutR     float64
	OutG     float64
	OutB     float64
	Specular float64
}

func RotateYawPitch(v Vec3, yawRad, pitchRad float64) Vec3 {
	cy, sy := math.Cos(yawRad), math.Sin(yawRad)
	cp, sp := math.Cos(pitchRad), math.Sin(pitchRad)
	x1 := v.X*cy + v.Z*sy
	z1 := -v.X*sy + v.Z*cy
	return Vec3{x1, v.Y*cp - z1*sp, v.Y*sp + z1*cp}
}

func GgxNdf(ndh, roughness float64) float64 {
	n := math.Max(0.0, math.Min(1.0, ndh))
	r := math.Max(0.04, roughness)
	a := r * r
	a2 := a * a
	d := (n*n)*(a2-1.0) + 1.0
	return a2 / (math.Pi*d*d + 1e-12)
}

func ProjectAndSort(nodes []SphereNode, camPos Vec3, yawRad, pitchRad, focalPx, vw, vh, poodleY, riderLeanY float64, sunDir Vec3) []ProjectedSphere {
	_ = riderLeanY
	sun := sunDir.Normalized()
	out := make([]ProjectedSphere, 0, len(nodes))
	for _, n := range nodes {
		wp := Vec3{n.LocalCenter.X, n.LocalCenter.Y + poodleY, n.LocalCenter.Z}
		d := Vec3{wp.X - camPos.X, wp.Y - camPos.Y, wp.Z - camPos.Z}
		vp := RotateYawPitch(d, -yawRad, -pitchRad)
		if vp.Z <= 0.25 {
			continue
		}
		invZ := math.Max(1.0, focalPx) / vp.Z
		viewDir := Vec3{-d.X, -d.Y, -d.Z}.Normalized()
		normal := Vec3{0.25*viewDir.X + 0.5*sun.X, 0.85, 0.25*viewDir.Z + 0.5*sun.Z}.Normalized()
		halfV := Vec3{viewDir.X + sun.X, viewDir.Y + sun.Y, viewDir.Z + sun.Z}.Normalized()
		wrap := 0.35
		if n.Kind == PartPomPom {
			wrap = 0.55
		}
		diffuse := math.Max(0.0, math.Min(1.0, (normal.Dot(sun)+wrap)/(1.0+wrap)))
		f0 := 0.045
		if n.Kind == PartCharm {
			f0 = 0.65
		}
		fres := f0 + (1.0-f0)*math.Pow(1.0-math.Max(0.0, math.Min(1.0, normal.Dot(viewDir))), 5.0)
		spec := GgxNdf(normal.Dot(halfV), n.Roughness) * fres
		if n.Kind == PartDryNose {
			spec *= 1.35
		}
		spec /= 1.0 + 0.25*spec
		light := 0.24 + 0.76*diffuse
		out = append(out, ProjectedSphere{
			Kind:     n.Kind,
			ScreenX:  vw*0.5 + vp.X*invZ,
			ScreenY:  vh*0.5 - vp.Y*invZ,
			Rx:       math.Abs(n.Radii.X * invZ),
			Ry:       math.Abs(n.Radii.Y * invZ),
			Depth:    vp.Z,
			OutR:     math.Max(0.0, math.Min(1.0, n.R*light+spec*0.45)),
			OutG:     math.Max(0.0, math.Min(1.0, n.G*light+spec*0.45)),
			OutB:     math.Max(0.0, math.Min(1.0, n.B*light+spec*0.45)),
			Specular: spec,
		})
	}
	sort.Slice(out, func(i, j int) bool { return out[i].Depth > out[j].Depth })
	return out
}
