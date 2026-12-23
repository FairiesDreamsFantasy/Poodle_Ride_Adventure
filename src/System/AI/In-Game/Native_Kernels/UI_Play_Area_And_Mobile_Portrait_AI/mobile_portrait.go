// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — UI Play Area & Mobile Portrait AI (Go)

package portraitai

import "math"

const (
	TabletMinWidthPx float64 = 600.0
	TouchMinTargetPx float64 = 44.0
)

type ViewportClass uint8

const (
	ViewLandscape ViewportClass = iota
	ViewPhonePortrait
	ViewTabletPortrait
)

type PortraitScreenMode uint8

const (
	ModeRetroUpperLandscape PortraitScreenMode = iota
	ModeFullVertical
)

type PortraitInput struct {
	ViewportW           float64
	ViewportH           float64
	SafeTop             float64
	SafeBottom          float64
	PortraitMode        PortraitScreenMode
	MenuBarCollapsed    bool
	TouchDeckExpanded   bool
	KeyboardConnected   bool
	ControllerConnected bool
	TouchCapable        bool
}

type PortraitLayout struct {
	ViewClass              ViewportClass
	MenuBarH               float64
	HudTopY                float64
	HudH                   float64
	CanvasTopY             float64
	CanvasW                float64
	CanvasH                float64
	TouchDeckTopY          float64
	TouchDeckH             float64
	ShowTouchControls      bool
	ShowTouchCommandsBtn   bool
	SpeakerGrillsForbidden bool
	HudAboveCanvasValid    bool
	FitsWithoutScroll      bool
}

func Classify(w, h float64) ViewportClass {
	if w >= h {
		return ViewLandscape
	}
	if w >= TabletMinWidthPx {
		return ViewTabletPortrait
	}
	return ViewPhonePortrait
}

func ShouldShowTouch(touchCapable, kbConnected, ctrlConnected bool) bool {
	return touchCapable && !kbConnected && !ctrlConnected
}

func VerifyHudAboveCanvas(hudTopY, hudH, canvasTopY float64) bool {
	return (hudTopY + hudH) <= (canvasTopY + 1e-6)
}

func SolveLayout(in PortraitInput) PortraitLayout {
	if in.ViewportW <= 0.0 || in.ViewportH <= 0.0 {
		return PortraitLayout{SpeakerGrillsForbidden: true}
	}
	vc := Classify(in.ViewportW, in.ViewportH)
	showTouch := ShouldShowTouch(in.TouchCapable, in.KeyboardConnected, in.ControllerConnected)
	showCmd := in.TouchCapable && vc != ViewLandscape

	safeT := math.Max(0.0, in.SafeTop)
	safeB := math.Max(0.0, in.SafeBottom)
	usableH := math.Max(180.0, in.ViewportH-safeT-safeB)

	menuH := 42.0
	if in.MenuBarCollapsed {
		menuH = 28.0
	} else if vc == ViewTabletPortrait {
		menuH = 48.0
	}
	hudH := 54.0
	if vc == ViewPhonePortrait {
		hudH = 46.0
	}

	deckH := 0.0
	if showTouch && vc != ViewLandscape {
		if in.TouchDeckExpanded {
			if vc == ViewTabletPortrait {
				deckH = 220.0
			} else {
				deckH = 186.0
			}
		} else {
			if vc == ViewTabletPortrait {
				deckH = 148.0
			} else {
				deckH = 128.0
			}
		}
	}

	remH := usableH - menuH - hudH - deckH
	if remH < 120.0 {
		deckH = math.Max(0.0, deckH-(120.0-remH))
		remH = usableH - menuH - hudH - deckH
	}

	hudTopY := safeT + menuH
	canvasTopY := hudTopY + hudH
	var canvasW, canvasH float64

	if vc == ViewLandscape || in.PortraitMode == ModeFullVertical {
		canvasW = in.ViewportW
		canvasH = remH
	} else {
		margin := 12.0
		if vc == ViewTabletPortrait {
			margin = 24.0
		}
		targetW := in.ViewportW - margin
		targetH := targetW * 0.68
		if targetH > remH {
			targetH = remH
			targetW = math.Max(220.0, math.Min(in.ViewportW, targetH/0.68))
		}
		canvasW = targetW
		canvasH = targetH
	}

	return PortraitLayout{
		ViewClass:              vc,
		MenuBarH:               menuH,
		HudTopY:                hudTopY,
		HudH:                   hudH,
		CanvasTopY:             canvasTopY,
		CanvasW:                canvasW,
		CanvasH:                canvasH,
		TouchDeckTopY:          in.ViewportH - safeB - deckH,
		TouchDeckH:             deckH,
		ShowTouchControls:      showTouch,
		ShowTouchCommandsBtn:   showCmd,
		SpeakerGrillsForbidden: true,
		HudAboveCanvasValid:    VerifyHudAboveCanvas(hudTopY, hudH, canvasTopY),
		FitsWithoutScroll:      (safeT + menuH + hudH + canvasH + deckH + safeB) <= (in.ViewportH + 1e-3),
	}
}
