// SPDX-License-Identifier: GPL-3.0-or-later
package riderrender

import "math"

type RiderCategory int

const (
	CategoryPrimaryBabylonFree RiderCategory = iota
	CategoryUncategorizedPreserved
	CategoryBabylonianQuarantined
)

type Vec3 struct {
	X, Y, Z float64
}

type Vec2 struct {
	X, Y float64
}

type RenderProjectionInput struct {
	WorldPoint       Vec3
	CameraOrigin     Vec3
	YawRad           float64
	PitchRad         float64
	FocalLengthPx    float64
	ViewportCenterX  float64
	ViewportCenterY  float64
	PixelGridSize    float64
}

type ProjectedPixelPoint struct {
	ScreenX          float64
	ScreenY          float64
	QuantizedX       float64
	QuantizedY       float64
	CameraDepth      float64
	InFrontOfCamera  bool
}

type PhilipGeometrySpec struct {
	CanonicalID        string
	PreservedCategory  RiderCategory
	IsBabylonFree      bool
	CameraHeightOffset float64
	EyeLevelOffset     float64
	FieldOfViewDeg     float64
}

func quantizeToPixelGrid(v, grid float64) float64 {
	g := math.Max(1.0, grid)
	return math.Floor(v/g+0.5) * g
}

func ProjectAndPixelate(in RenderProjectionInput) ProjectedPixelPoint {
	dx := in.WorldPoint.X - in.CameraOrigin.X
	dy := in.WorldPoint.Y - in.CameraOrigin.Y
	dz := in.WorldPoint.Z - in.CameraOrigin.Z

	cosY, sinY := math.Cos(in.YawRad), math.Sin(in.YawRad)
	cosP, sinP := math.Cos(in.PitchRad), math.Sin(in.PitchRad)

	vx := dx*cosY - dz*sinY
	vzYaw := dx*sinY + dz*cosY
	vy := dy*cosP - vzYaw*sinP
	vz := dy*sinP + vzYaw*cosP

	if vz <= 0.1 {
		return ProjectedPixelPoint{CameraDepth: vz, InFrontOfCamera: false}
	}

	f := math.Max(50.0, in.FocalLengthPx)
	sx := in.ViewportCenterX + (vx/vz)*f
	sy := in.ViewportCenterY - (vy/vz)*f
	return ProjectedPixelPoint{
		ScreenX:         sx,
		ScreenY:         sy,
		QuantizedX:      quantizeToPixelGrid(sx, in.PixelGridSize),
		QuantizedY:      quantizeToPixelGrid(sy, in.PixelGridSize),
		CameraDepth:     vz,
		InFrontOfCamera: true,
	}
}

func PolygonSignedArea(vertices []Vec2) float64 {
	if len(vertices) < 3 {
		return 0.0
	}
	twice := 0.0
	for i := range vertices {
		j := (i + 1) % len(vertices)
		twice += vertices[i].X*vertices[j].Y - vertices[j].X*vertices[i].Y
	}
	return 0.5 * twice
}

func IsCCWWinding(vertices []Vec2) bool {
	return PolygonSignedArea(vertices) > 1e-9
}

func BlendLimbAngleDeg(baseDeg, strideAmpDeg, phaseRad, lean01 float64) float64 {
	l := math.Max(0.0, math.Min(1.0, lean01))
	return baseDeg + strideAmpDeg*math.Sin(phaseRad) + l*14.0
}

func GetPhilipPreservedSpec() PhilipGeometrySpec {
	return PhilipGeometrySpec{
		CanonicalID:        "philip",
		PreservedCategory:  CategoryUncategorizedPreserved,
		IsBabylonFree:      false,
		CameraHeightOffset: 66.0,
		EyeLevelOffset:     3.5,
		FieldOfViewDeg:     95.0,
	}
}
