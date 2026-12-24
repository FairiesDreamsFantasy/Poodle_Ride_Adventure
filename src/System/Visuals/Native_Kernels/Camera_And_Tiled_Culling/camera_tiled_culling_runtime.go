// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Camera Spring & O(1) Tiled Culling Runtime (Go)

package cameracullingkernel

import "math"

const (
	ArchTileSizeFt     = 16.0
	DefaultSpringOmega = 8.5
)

type WorldAabb struct {
	MinX, MinY, MaxX, MaxY float64
}

func (a WorldAabb) Intersects(b WorldAabb) bool {
	return a.MinX <= b.MaxX && a.MaxX >= b.MinX &&
		a.MinY <= b.MaxY && a.MaxY >= b.MinY
}

func (a WorldAabb) IntersectsCircle(cx, cy, radius float64) bool {
	r := math.Max(0.0, radius)
	px := math.Max(a.MinX, math.Min(a.MaxX, cx))
	py := math.Max(a.MinY, math.Min(a.MaxY, cy))
	dx := cx - px
	dy := cy - py
	return (dx*dx + dy*dy) <= (r * r)
}

type TileWindow struct {
	MinTileX     int32
	MaxTileX     int32
	MinTileY     int32
	MaxTileY     int32
	VisibleCount uint32
}

type SpringCamera struct {
	PosX        float64
	PosY        float64
	VelX        float64
	VelY        float64
	ZoomPxPerFt float64
	OmegaRadS   float64
}

func NewSpringCamera(startX, startY, zoom float64) *SpringCamera {
	if zoom < 1.0 {
		zoom = 18.0
	}
	return &SpringCamera{
		PosX:        startX,
		PosY:        startY,
		ZoomPxPerFt: zoom,
		OmegaRadS:   DefaultSpringOmega,
	}
}

func stepAxis(pos, vel *float64, target, omega, dt float64) {
	x0 := *pos - target
	v0 := *vel
	decay := math.Exp(-omega * dt)
	c1 := x0
	c2 := v0 + omega*x0
	*pos = target + (c1+c2*dt)*decay
	*vel = (c2 - omega*(c1+c2*dt)) * decay
}

func (c *SpringCamera) Step(targetX, targetY, dtSec float64) {
	dt := math.Max(0.0, math.Min(0.25, dtSec))
	omega := math.Max(0.5, c.OmegaRadS)
	stepAxis(&c.PosX, &c.VelX, targetX, omega, dt)
	stepAxis(&c.PosY, &c.VelY, targetY, omega, dt)
}

func (c *SpringCamera) ViewBounds(vpW, vpH, padFt float64) WorldAabb {
	pad := math.Max(0.0, padFt)
	zoom := math.Max(1.0, c.ZoomPxPerFt)
	halfW := (vpW*0.5)/zoom + pad
	halfH := (vpH*0.5)/zoom + pad
	return WorldAabb{
		MinX: c.PosX - halfW,
		MinY: c.PosY - halfH,
		MaxX: c.PosX + halfW,
		MaxY: c.PosY + halfH,
	}
}

func ComputeTileWindow(view WorldAabb, tileFt float64, minX, maxX, minY, maxY int32) TileWindow {
	tile := math.Max(0.5, tileFt)
	tx0 := int32(math.Floor(view.MinX / tile))
	tx1 := int32(math.Floor(view.MaxX / tile))
	ty0 := int32(math.Floor(view.MinY / tile))
	ty1 := int32(math.Floor(view.MaxY / tile))
	if tx0 < minX {
		tx0 = minX
	}
	if tx1 > maxX {
		tx1 = maxX
	}
	if ty0 < minY {
		ty0 = minY
	}
	if ty1 > maxY {
		ty1 = maxY
	}
	var count uint32
	if tx1 >= tx0 && ty1 >= ty0 {
		nx := uint64(int64(tx1) - int64(tx0) + 1)
		ny := uint64(int64(ty1) - int64(ty0) + 1)
		prod := nx * ny
		if prod > math.MaxUint32 {
			count = math.MaxUint32
		} else {
			count = uint32(prod)
		}
	}
	return TileWindow{
		MinTileX:     tx0,
		MaxTileX:     tx1,
		MinTileY:     ty0,
		MaxTileY:     ty1,
		VisibleCount: count,
	}
}

func PortraitCameraZoom(baseZoom, vpW, vpH float64, retroUpper bool) float64 {
	minDim := math.Min(math.Max(64.0, vpW), math.Max(64.0, vpH))
	factor := 1.05
	if retroUpper {
		factor = 0.92
	}
	z := math.Max(1.0, baseZoom) * (minDim / 720.0) * factor
	return math.Max(6.0, math.Min(48.0, z))
}
