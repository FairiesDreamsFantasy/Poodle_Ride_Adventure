// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Resolution Scaling & iPadOS VRAM Guard Runtime (Go)

package resolutionkernel

import "math"

const (
	IpadMaxBackingW = 1200
	IpadMaxBackingH = 800
)

type ResolutionTier uint8

const (
	ResSd480p ResolutionTier = iota
	ResHd720p
	ResFhd1080p
	ResQhd1440p
	ResUhd4k
	ResUhd8k
)

type PortraitMode uint8

const (
	PortraitOff PortraitMode = iota
	PortraitRetroUpperLandscape
	PortraitFullVertical
)

type DisplayRequest struct {
	CssWidth            uint32
	CssHeight           uint32
	DevicePixelRatio    float64
	Tier                ResolutionTier
	PortraitMode        PortraitMode
	IsIpadOrIos         bool
	HudReservedHeightPx uint32
}

type BackingSurface struct {
	BackingWidth    uint32
	BackingHeight   uint32
	CanvasCssX      uint32
	CanvasCssY      uint32
	CanvasCssWidth  uint32
	CanvasCssHeight uint32
	EffectiveDpr    float64
	VramRgba8Bytes  uint64
	VramClamped     bool
}

func TierDimensions(t ResolutionTier) (uint32, uint32) {
	switch t {
	case ResSd480p:
		return 854, 480
	case ResHd720p:
		return 1280, 720
	case ResFhd1080p:
		return 1920, 1080
	case ResQhd1440p:
		return 2560, 1440
	case ResUhd4k:
		return 3840, 2160
	case ResUhd8k:
		return 7680, 4320
	default:
		return 1280, 720
	}
}

func SolveBackingSurface(req DisplayRequest) BackingSurface {
	availW := req.CssWidth
	if availW < 320 {
		availW = 320
	}
	hudH := req.HudReservedHeightPx
	availH := uint32(240)
	if req.CssHeight > hudH+120 {
		availH = req.CssHeight - hudH
	}

	tierW, tierH := TierDimensions(req.Tier)
	var cssX, cssW, cssH uint32
	cssY := hudH

	switch req.PortraitMode {
	case PortraitRetroUpperLandscape:
		targetH := uint32(math.Floor(float64(availW) * 0.625))
		maxH := uint32(math.Floor(float64(availH) * 0.54))
		if targetH > maxH {
			targetH = maxH
		}
		if targetH < 160 {
			targetH = 160
		}
		cssW = availW
		cssH = targetH
	case PortraitFullVertical:
		cssW = availW
		cssH = availH
	default:
		aspect := float64(tierW) / float64(tierH)
		fitW := availW
		fitH := uint32(math.Floor(float64(fitW) / aspect))
		if fitH > availH {
			fitH = availH
			fitW = uint32(math.Floor(float64(fitH) * aspect))
		}
		if fitW < 64 {
			fitW = 64
		}
		if fitH < 64 {
			fitH = 64
		}
		cssW = fitW
		cssH = fitH
		if availW > cssW {
			cssX = (availW - cssW) / 2
		}
	}

	effDpr := req.DevicePixelRatio
	if req.IsIpadOrIos {
		effDpr = 1.0
	} else {
		if effDpr < 0.25 {
			effDpr = 1.0
		} else if effDpr > 2.0 {
			effDpr = 2.0
		}
	}

	bw := float64(cssW) * effDpr
	bh := float64(cssH) * effDpr
	if bw > float64(tierW) || bh > float64(tierH) {
		s := math.Min(float64(tierW)/bw, float64(tierH)/bh)
		bw *= s
		bh *= s
	}

	clamped := false
	if req.IsIpadOrIos && (bw > IpadMaxBackingW || bh > IpadMaxBackingH) {
		s := math.Min(IpadMaxBackingW/bw, IpadMaxBackingH/bh)
		bw *= s
		bh *= s
		clamped = true
	}

	outW := uint32(math.Round(bw))
	outH := uint32(math.Round(bh))
	if outW < 64 {
		outW = 64
	}
	if outH < 64 {
		outH = 64
	}

	return BackingSurface{
		BackingWidth:    outW,
		BackingHeight:   outH,
		CanvasCssX:      cssX,
		CanvasCssY:      cssY,
		CanvasCssWidth:  cssW,
		CanvasCssHeight: cssH,
		EffectiveDpr:    effDpr,
		VramRgba8Bytes:  uint64(outW) * uint64(outH) * 4,
		VramClamped:     clamped,
	}
}

func Lanczos3Weight(x float64) float64 {
	ax := math.Abs(x)
	if ax < 1e-8 {
		return 1.0
	}
	if ax >= 3.0 {
		return 0.0
	}
	pix := math.Pi * ax
	pix3 := pix / 3.0
	return (math.Sin(pix) / pix) * (math.Sin(pix3) / pix3)
}

func Lanczos3Taps(fracOffset float64) [6]float64 {
	f := fracOffset - math.Floor(fracOffset)
	var taps [6]float64
	sum := 0.0
	for i := 0; i < 6; i++ {
		w := Lanczos3Weight(float64(i-2) - f)
		taps[i] = w
		sum += w
	}
	if math.Abs(sum) > 1e-9 {
		for i := 0; i < 6; i++ {
			taps[i] /= sum
		}
	}
	return taps
}
