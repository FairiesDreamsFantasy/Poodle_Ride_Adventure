// SPDX-License-Identifier: GPL-3.0-or-later
// Package projlod provides perspective projection, painter's sorting, and viewport layout math.
package projlod

import (
	"math"
	"sort"
)

const (
	ViewDesktopLandscape    = 0
	ViewPhonePortraitRetro  = 1
	ViewPhonePortraitFull   = 2
	ViewTabletPortraitRetro = 3
	ViewTabletPortraitFull  = 4
)

const (
	LodUltra  uint8 = 0
	LodHigh   uint8 = 1
	LodMedium uint8 = 2
	LodLow    uint8 = 3
	LodCulled uint8 = 4
)

type CameraState struct {
	XFt, YFt, ZFt               float64
	YawRad, PitchRad, FovYRad   float64
	NearFt, FarFt               float64
	ViewportWPx, ViewportHPx    float64
}

type ProjectedPoint struct {
	ScreenXPx    float64
	ScreenYPx    float64
	DepthFt      float64
	ScalePxPerFt float64
	Visible      bool
}

type ViewportLayout struct {
	HudTopPx               float64
	HudHeightPx            float64
	CanvasTopPx            float64
	CanvasLeftPx           float64
	CanvasWidthPx          float64
	CanvasHeightPx         float64
	TouchDeckTopPx         float64
	TouchDeckHeightPx      float64
	HudStrictlyAboveCanvas bool
}

type DrawItem struct {
	EntityID  uint32
	DepthFt   float64
	LayerBias int32
	LodTier   uint8
}

func ProjectWorldToScreen(cam CameraState, wx, wy, wz float64) ProjectedPoint {
	dx, dy, dz := wx-cam.XFt, wy-cam.YFt, wz-cam.ZFt
	cy, sy := math.Cos(cam.YawRad), math.Sin(cam.YawRad)
	rx := dx*cy - dy*sy
	ry := dx*sy + dy*cy
	cp, sp := math.Cos(cam.PitchRad), math.Sin(cam.PitchRad)
	camForward := ry*cp - dz*sp
	camUp := ry*sp + dz*cp

	if camForward < cam.NearFt || camForward > cam.FarFt {
		return ProjectedPoint{DepthFt: camForward, Visible: false}
	}
	focalPx := (0.5 * cam.ViewportHPx) / math.Tan(0.5*cam.FovYRad)
	scale := focalPx / camForward
	sx := 0.5*cam.ViewportWPx + rx*scale
	syPx := 0.5*cam.ViewportHPx - camUp*scale
	vis := sx >= -0.25*cam.ViewportWPx && sx <= 1.25*cam.ViewportWPx &&
		syPx >= -0.25*cam.ViewportHPx && syPx <= 1.25*cam.ViewportHPx
	return ProjectedPoint{sx, syPx, camForward, scale, vis}
}

func SortPaintersOrder(items []DrawItem) {
	sort.SliceStable(items, func(i, j int) bool {
		if items[i].LayerBias != items[j].LayerBias {
			return items[i].LayerBias < items[j].LayerBias
		}
		if items[i].DepthFt != items[j].DepthFt {
			return items[i].DepthFt > items[j].DepthFt
		}
		return items[i].EntityID < items[j].EntityID
	})
}

func ComputeViewportLayout(mode int, screenW, screenH, hudH float64, touchDeckVisible bool) ViewportLayout {
	safeHud := math.Max(0, math.Min(hudH, screenH*0.35))
	availH := screenH - safeHud
	if mode == ViewDesktopLandscape {
		return ViewportLayout{0, safeHud, safeHud, 0, screenW, availH, screenH, 0, true}
	}
	if mode == ViewPhonePortraitRetro || mode == ViewTabletPortraitRetro {
		aspect := 4.0 / 3.0
		if mode == ViewTabletPortraitRetro {
			aspect = 16.0 / 10.0
		}
		maxH := availH * 0.72
		if touchDeckVisible {
			maxH = availH * 0.54
		}
		h := math.Min(screenW/aspect, maxH)
		w := math.Min(h*aspect, screenW)
		deckH := 0.0
		if touchDeckVisible {
			deckH = availH - h
		}
		return ViewportLayout{0, safeHud, safeHud, 0.5 * (screenW - w), w, h, safeHud + h, deckH, true}
	}
	deckH := 0.0
	if touchDeckVisible {
		deckH = availH * 0.28
	}
	canvasH := availH - deckH
	return ViewportLayout{0, safeHud, safeHud, 0, screenW, canvasH, safeHud + canvasH, deckH, true}
}

func ComputePixelRatioBudget(deviceDpr, canvasW, canvasH, maxMegapixels float64) float64 {
	dpr := deviceDpr
	if dpr <= 0.25 {
		dpr = 1.0
	}
	maxDpr := math.Sqrt((maxMegapixels * 1e6) / math.Max(1.0, canvasW*canvasH))
	chosen := math.Min(dpr, maxDpr)
	return math.Max(0.75, math.Min(2.0, chosen))
}
