// SPDX-License-Identifier: GPL-3.0-or-later
package hudportraitbridge

import "math"

type ViewportDevice int

const (
	DeviceDesktopLandscape ViewportDevice = iota
	DeviceMobilePhonePortrait
	DeviceTabletPortrait
)

type PortraitScreenMode int

const (
	ScreenRetroUpper PortraitScreenMode = iota
	ScreenVerticalFull
)

type ViewportRequest struct {
	Device              ViewportDevice
	ScreenMode          PortraitScreenMode
	ViewportWPx         float64
	ViewportHPx         float64
	MenuBarCollapsed    bool
	TouchDeckExpanded   bool
	KeyboardConnected   bool
	ControllerConnected bool
}

type PortraitLayout struct {
	MenuBarHPx          float64
	HudTopPx            float64
	HudBottomPx         float64
	CanvasTopPx         float64
	CanvasHeightPx      float64
	TouchDeckTopPx      float64
	TouchDeckHeightPx   float64
	TouchDeckVisible    bool
	HudAboveCanvasValid bool
	ZeroScrollValid     bool
}

func ComputeLayout(req ViewportRequest) PortraitLayout {
	w := math.Max(320.0, req.ViewportWPx)
	h := math.Max(480.0, req.ViewportHPx)
	isPortraitMobile := req.Device == DeviceMobilePhonePortrait || req.Device == DeviceTabletPortrait

	menuH := 44.0
	if req.MenuBarCollapsed {
		menuH = 28.0
	} else if req.Device == DeviceTabletPortrait {
		menuH = 52.0
	}

	hudH := 58.0
	if req.Device == DeviceTabletPortrait {
		hudH = 68.0
	}

	touchVis := isPortraitMobile && !(req.KeyboardConnected || req.ControllerConnected)
	deckH := 0.0
	if touchVis {
		if req.TouchDeckExpanded {
			capH := 230.0
			if req.Device == DeviceTabletPortrait {
				capH = 290.0
			}
			deckH = math.Min(h*0.34, capH)
		} else {
			deckH = 132.0
		}
	}

	hudTop := menuH
	hudBottom := hudTop + hudH
	canvasTop := hudBottom
	availCanvas := math.Max(160.0, h-canvasTop-deckH)

	canvasH := availCanvas
	if isPortraitMobile && req.ScreenMode == ScreenRetroUpper {
		retroH := math.Max(180.0, w*0.68)
		canvasH = math.Min(availCanvas, retroH)
	}

	touchDeckTop := canvasTop + availCanvas
	return PortraitLayout{
		MenuBarHPx:          menuH,
		HudTopPx:            hudTop,
		HudBottomPx:         hudBottom,
		CanvasTopPx:         canvasTop,
		CanvasHeightPx:      canvasH,
		TouchDeckTopPx:      touchDeckTop,
		TouchDeckHeightPx:   deckH,
		TouchDeckVisible:    touchVis,
		HudAboveCanvasValid: hudBottom <= canvasTop+1e-9,
		ZeroScrollValid:     (touchDeckTop + deckH) <= (h + 1e-9),
	}
}
