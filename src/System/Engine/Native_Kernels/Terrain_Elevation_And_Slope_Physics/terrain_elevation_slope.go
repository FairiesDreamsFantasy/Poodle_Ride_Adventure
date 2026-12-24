// SPDX-License-Identifier: GPL-3.0-or-later
// Package terrain provides bilinear heightfield interpolation and 19.5-ft Sky Ramp geometry.
package terrain

import "math"

const (
	SkyRampWidthFt       = 19.5
	MaxClimbableSlopeDeg = 38.0
)

type Sample struct {
	ElevationFt float64
	Nx, Ny, Nz  float64
	SlopeDeg    float64
	Climbable   bool
}

type Heightfield struct {
	Cols, Rows         int
	CellSizeFt         float64
	OriginXFt, OriginY float64
	Heights            []float64
}

func NewHeightfield(cols, rows int, cellSizeFt, ox, oy float64) *Heightfield {
	if cols < 2 {
		cols = 2
	}
	if rows < 2 {
		rows = 2
	}
	if cellSizeFt <= 1e-6 {
		cellSizeFt = 8.0
	}
	return &Heightfield{cols, rows, cellSizeFt, ox, oy, make([]float64, cols*rows)}
}

func (h *Heightfield) Get(cx, cy int) float64 {
	if cx < 0 {
		cx = 0
	} else if cx >= h.Cols {
		cx = h.Cols - 1
	}
	if cy < 0 {
		cy = 0
	} else if cy >= h.Rows {
		cy = h.Rows - 1
	}
	return h.Heights[cy*h.Cols+cx]
}

func (h *Heightfield) SampleAt(wx, wy float64) Sample {
	gx := math.Max(0, math.Min(float64(h.Cols-1), (wx-h.OriginXFt)/h.CellSizeFt))
	gy := math.Max(0, math.Min(float64(h.Rows-1), (wy-h.OriginY)/h.CellSizeFt))
	x0, y0 := int(math.Floor(gx)), int(math.Floor(gy))
	x1, y1 := x0+1, y0+1
	if x1 >= h.Cols {
		x1 = h.Cols - 1
	}
	if y1 >= h.Rows {
		y1 = h.Rows - 1
	}
	u, v := gx-float64(x0), gy-float64(y0)
	z00, z10, z01, z11 := h.Get(x0, y0), h.Get(x1, y0), h.Get(x0, y1), h.Get(x1, y1)
	elev := (z00+(z10-z00)*u)*(1-v) + (z01+(z11-z01)*u)*v
	dzDx := ((z10-z00)*(1-v) + (z11-z01)*v) / h.CellSizeFt
	dzDy := ((z01-z00)*(1-u) + (z11-z10)*u) / h.CellSizeFt
	l := math.Sqrt(dzDx*dzDx + dzDy*dzDy + 1)
	nx, ny, nz := -dzDx/l, -dzDy/l, 1/l
	slope := math.Acos(math.Max(-1, math.Min(1, nz))) * (180.0 / math.Pi)
	return Sample{elev, nx, ny, nz, slope, slope <= MaxClimbableSlopeDeg}
}
