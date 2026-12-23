// SPDX-License-Identifier: GPL-3.0-or-later
package ridercontrols

import "math"

type InputFormFactor int

const (
	FormDesktop InputFormFactor = iota
	FormPhonePortrait
	FormTabletPortrait
)

type UiScreenContext int

const (
	CtxPlayArea UiScreenContext = iota
	CtxRiderSelect
	CtxPoodleSelect
	CtxStorybookOrInventory
)

type ControllerAction int

const (
	ActionNone ControllerAction = iota
	ActionJump
	ActionInteract
	ActionUiNavigate
	ActionCedellaSmoothMove
	ActionDiscreteArrowStep
)

type ControlRouterInput struct {
	FormFactor           InputFormFactor
	ScreenContext        UiScreenContext
	KeyboardConnected    bool
	ControllerConnected  bool
	AButtonPressed       bool
	InteractableInRange  bool
	ArrowKeyPressed      bool
	CedellaNumpadActive  bool
	NumpadTurnAxis       float64
	DeltaSec             float64
}

type ControlRouterOutput struct {
	PrimaryAction               ControllerAction
	TouchControlsVisible        bool
	TouchCommandsModalAvailable bool
	ArrowMovesCharacter         bool
	BypassGridSnapping          bool
	SmoothYawDeltaDeg           float64
}

func RouteInput(in ControlRouterInput) ControlRouterOutput {
	isMobile := in.FormFactor == FormPhonePortrait || in.FormFactor == FormTabletPortrait
	touchVis := isMobile && !(in.KeyboardConnected || in.ControllerConnected)
	inPlay := in.ScreenContext == CtxPlayArea
	inUiOverlay := in.ScreenContext == CtxStorybookOrInventory

	action := ActionNone
	arrowMoves := false
	bypassSnap := false
	yawDelta := 0.0

	if in.AButtonPressed {
		if inPlay {
			if in.InteractableInRange {
				action = ActionInteract
			} else {
				action = ActionJump
			}
		} else {
			action = ActionUiNavigate
		}
	} else if in.CedellaNumpadActive && inPlay {
		action = ActionCedellaSmoothMove
		bypassSnap = true
		dt := math.Max(0.0, math.Min(0.25, in.DeltaSec))
		axis := math.Max(-1.0, math.Min(1.0, in.NumpadTurnAxis))
		yawDelta = axis * 180.0 * dt
	} else if in.ArrowKeyPressed {
		if inUiOverlay || !inPlay {
			action = ActionUiNavigate
			arrowMoves = false
		} else {
			action = ActionDiscreteArrowStep
			arrowMoves = true
		}
	}

	return ControlRouterOutput{
		PrimaryAction:               action,
		TouchControlsVisible:        touchVis,
		TouchCommandsModalAvailable: isMobile,
		ArrowMovesCharacter:         arrowMoves,
		BypassGridSnapping:          bypassSnap,
		SmoothYawDeltaDeg:           yawDelta,
	}
}

func ShouldAnnounce45Deg(prevYawDeg, nextYawDeg float64) bool {
	wrap := func(d float64) float64 {
		r := math.Mod(d, 360.0)
		if r < 0.0 {
			r += 360.0
		}
		return r
	}
	return int(math.Floor(wrap(prevYawDeg)/45.0)) != int(math.Floor(wrap(nextYawDeg)/45.0))
}
