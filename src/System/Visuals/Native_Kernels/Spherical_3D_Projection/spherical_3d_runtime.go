// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — 3D Spherical Projection & Head Stability Runtime (Go)

package spherical3dkernel

import (
	"math"
	"sort"
)

type BodyPartGroup uint8

const (
	PartTorsoOrLimb BodyPartGroup = iota
	PartHeadOrNose
	PartRiderTorso
)

type Vec3 struct {
	X, Y, Z float64
}

type Quat struct {
	W, X, Y, Z float64
}

func QuatFromEulerYxz(yaw, pitch, roll float64) Quat {
	cy, sy := math.Cos(yaw*0.5), math.Sin(yaw*0.5)
	cp, sp := math.Cos(pitch*0.5), math.Sin(pitch*0.5)
	cr, sr := math.Cos(roll*0.5), math.Sin(roll*0.5)
	q := Quat{
		W: cy*cp*cr + sy*sp*sr,
		X: cy*sp*cr + sy*cp*sr,
		Y: sy*cp*cr - cy*sp*sr,
		Z: cy*cp*sr - sy*sp*cr,
	}
	mag := math.Sqrt(q.W*q.W + q.X*q.X + q.Y*q.Y + q.Z*q.Z)
	if mag < 1e-12 {
		return Quat{W: 1}
	}
	return Quat{W: q.W / mag, X: q.X / mag, Y: q.Y / mag, Z: q.Z / mag}
}

func (q Quat) Rotate(v Vec3) Vec3 {
	tx := 2.0 * (q.Y*v.Z - q.Z*v.Y)
	ty := 2.0 * (q.Z*v.X - q.X*v.Z)
	tz := 2.0 * (q.X*v.Y - q.Y*v.X)
	return Vec3{
		X: v.X + q.W*tx + (q.Y*tz - q.Z*ty),
		Y: v.Y + q.W*ty + (q.Z*tx - q.X*tz),
		Z: v.Z + q.W*tz + (q.X*ty - q.Y*tx),
	}
}

type Camera3D struct {
	Position        Vec3
	YawRad          float64
	PitchRad        float64
	FocalLengthPx   float64
	ViewportCenterX float64
	ViewportCenterY float64
	NearClip        float64
	FarClip         float64
}

type SpherePrimitive struct {
	Id          uint32
	Group       BodyPartGroup
	LocalCenter Vec3
	Radius      float64
}

type ProjectedSphere struct {
	Id           uint32
	ScreenX      float64
	ScreenY      float64
	ScreenRadius float64
	ViewDepth    float64
	Visible      bool
}

func ApplyHeadStabilityKinematics(
	group BodyPartGroup,
	localPos Vec3,
	poodleYOffset, riderYOffset, riderLeanRad float64,
) Vec3 {
	if group == PartRiderTorso {
		c, s := math.Cos(riderLeanRad), math.Sin(riderLeanRad)
		ry := localPos.Y*c - localPos.Z*s
		rz := localPos.Y*s + localPos.Z*c
		return Vec3{X: localPos.X, Y: ry + poodleYOffset + riderYOffset, Z: rz}
	}
	return Vec3{X: localPos.X, Y: localPos.Y + poodleYOffset, Z: localPos.Z}
}

func ProjectSphere(
	cam Camera3D,
	prim SpherePrimitive,
	modelRot Quat,
	modelOrigin Vec3,
	poodleYOffset, riderYOffset, riderLeanRad float64,
) ProjectedSphere {
	kin := ApplyHeadStabilityKinematics(prim.Group, prim.LocalCenter, poodleYOffset, riderYOffset, riderLeanRad)
	rot := modelRot.Rotate(kin)
	dx := rot.X + modelOrigin.X - cam.Position.X
	dy := rot.Y + modelOrigin.yOrZero() - cam.Position.Y
	dz := rot.Z + modelOrigin.Z - cam.Position.Z

	cy, sy := math.Cos(-cam.YawRad), math.Sin(-cam.YawRad)
	vx1 := dx*cy - dz*sy
	vz1 := dx*sy + dz*cy

	cp, sp := math.Cos(-cam.PitchRad), math.Sin(-cam.PitchRad)
	vy := dy*cp - vz1*sp
	vz := dy*sp + vz1*cp

	if vz <= cam.NearClip || vz >= cam.FarClip {
		return ProjectedSphere{Id: prim.Id, ViewDepth: vz, Visible: false}
	}

	invZ := cam.FocalLengthPx / vz
	sr := prim.Radius * invZ
	return ProjectedSphere{
		Id:           prim.Id,
		ScreenX:      cam.ViewportCenterX + vx1*invZ,
		ScreenY:      cam.ViewportCenterY - vy*invZ,
		ScreenRadius: sr,
		ViewDepth:    vz,
		Visible:      sr > 0.25,
	}
}

func (v Vec3) yOrZero() float64 {
	return v.Y
}

func SortBackToFront(spheres []ProjectedSphere) {
	sort.SliceStable(spheres, func(i, j int) bool {
		return spheres[i].ViewDepth > spheres[j].ViewDepth
	})
}
