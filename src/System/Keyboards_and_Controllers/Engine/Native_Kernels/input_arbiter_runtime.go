// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Unified Input Arbiter Runtime (Go)
// Deterministic event ring buffer and hardware/touch modality arbiter.

package inputengine

import "math"

const (
	RingCapacity         = 64
	RingMask             = RingCapacity - 1
	MaxActionSlots       = 32
	HardwareHysteresisMs = 250.0
	FixedStepMs          = 1000.0 / 60.0
)

type InputModality uint8

const (
	ModalityNone InputModality = iota
	ModalityKeyboard
	ModalityGamepad
	ModalityTouchscreen
)

type UiContext uint8

const (
	UiGameplay UiContext = iota
	UiStorybook
	UiInventory
	UiModal
	UiPaused
)

type InputEvent struct {
	TimestampUs uint64
	SequenceId  uint32
	ActionId    uint16
	Modality    InputModality
	Pressed     bool
	AnalogValue float32
	AxisX       float32
	AxisY       float32
}

type ActionFrame struct {
	HeldMask             uint32
	PressedEdgeMask      uint32
	ReleasedEdgeMask     uint32
	MoveX                float32
	MoveY                float32
	TurnRateNorm         float32
	TouchControlsVisible bool
	MovementAllowed      bool
	ActiveModality       InputModality
	Tick                 uint64
}

type InputArbiter struct {
	ring              [RingCapacity]InputEvent
	head              uint32
	tail              uint32
	dropped           uint32
	touchCapable      bool
	keyboardConnected bool
	gamepadConnected  bool
	touchDeckVisible  bool
	touchDeckExpanded bool
	lastHardwareMs    float64
	activeModality    InputModality
	uiContext         UiContext
	prevHeldMask      uint32
	currHeldMask      uint32
	analog            [MaxActionSlots]float32
	axisX             float32
	axisY             float32
	accumulatorMs     float64
	tick              uint64
}

func NewInputArbiter(touchCapable bool) *InputArbiter {
	mod := ModalityKeyboard
	if touchCapable {
		mod = ModalityTouchscreen
	}
	return &InputArbiter{
		touchCapable:     touchCapable,
		touchDeckVisible: touchCapable,
		lastHardwareMs:   -10000.0,
		activeModality:   mod,
		uiContext:        UiGameplay,
	}
}

func clampF32(v, lo, hi float32) float32 {
	if v < lo {
		return lo
	}
	if v > hi {
		return hi
	}
	return v
}

func (a *InputArbiter) SetHardwarePresence(kb, gp bool, nowMs float64) {
	hadHw := a.keyboardConnected || a.gamepadConnected
	hasHw := kb || gp
	a.keyboardConnected = kb
	a.gamepadConnected = gp

	if hasHw {
		a.touchDeckVisible = false
		a.lastHardwareMs = nowMs
		if gp {
			a.activeModality = ModalityGamepad
		} else {
			a.activeModality = ModalityKeyboard
		}
	} else if hadHw && a.touchCapable {
		a.touchDeckVisible = true
		a.activeModality = ModalityTouchscreen
	}
}

func (a *InputArbiter) SetUiContext(ctx UiContext) {
	a.uiContext = ctx
	if ctx != UiGameplay {
		for slot := 0; slot < 6; slot++ {
			a.currHeldMask &^= (1 << uint(slot))
			a.analog[slot] = 0
		}
		a.axisX = 0
		a.axisY = 0
	}
}

func (a *InputArbiter) ToggleTouchDeckExpanded() {
	a.touchDeckExpanded = !a.touchDeckExpanded
}

func (a *InputArbiter) Enqueue(evt InputEvent) bool {
	if (a.head - a.tail) >= RingCapacity {
		a.dropped++
		return false
	}
	a.ring[a.head&RingMask] = evt
	a.head++
	return true
}

func (a *InputArbiter) ShouldShowTouchControls(nowMs float64) bool {
	if !a.touchCapable || a.keyboardConnected || a.gamepadConnected {
		return false
	}
	if (nowMs - a.lastHardwareMs) < HardwareHysteresisMs {
		return false
	}
	return a.touchDeckVisible
}

func (a *InputArbiter) applyEvent(evt InputEvent, nowMs float64) {
	if evt.Modality == ModalityKeyboard || evt.Modality == ModalityGamepad {
		a.lastHardwareMs = nowMs
		a.touchDeckVisible = false
		a.activeModality = evt.Modality
	} else if evt.Modality == ModalityTouchscreen {
		if !a.keyboardConnected && !a.gamepadConnected && (nowMs-a.lastHardwareMs) >= HardwareHysteresisMs {
			a.touchDeckVisible = true
			a.activeModality = ModalityTouchscreen
		}
	}

	blocked := a.uiContext != UiGameplay && evt.ActionId <= 5
	if int(evt.ActionId) < MaxActionSlots && !blocked {
		bit := uint32(1) << evt.ActionId
		if evt.Pressed {
			a.currHeldMask |= bit
			lvl := evt.AnalogValue
			if lvl <= 0 {
				lvl = 1.0
			}
			a.analog[evt.ActionId] = clampF32(lvl, 0, 1)
		} else {
			a.currHeldMask &^= bit
			a.analog[evt.ActionId] = 0
		}
	}

	if a.uiContext == UiGameplay {
		a.axisX = clampF32(evt.AxisX, -1, 1)
		a.axisY = clampF32(evt.AxisY, -1, 1)
	}
}

func (a *InputArbiter) Step(deltaMs, nowMs float64) ActionFrame {
	for a.tail != a.head {
		evt := a.ring[a.tail&RingMask]
		a.tail++
		a.applyEvent(evt, nowMs)
	}

	dt := deltaMs
	if dt < 0 {
		dt = 0
	} else if dt > 200 {
		dt = 200
	}
	a.accumulatorMs += dt
	for steps := 0; a.accumulatorMs >= FixedStepMs && steps < 8; steps++ {
		a.accumulatorMs -= FixedStepMs
		a.tick++
	}

	prev := a.prevHeldMask
	curr := a.currHeldMask
	allowMove := a.uiContext == UiGameplay

	var moveX, moveY, turn float32
	if allowMove {
		fwd := a.analog[0] - a.analog[1]
		strafe := a.analog[5] - a.analog[4]
		vx := strafe + a.axisX
		vy := fwd + a.axisY
		mag := float32(math.Hypot(float64(vx), float64(vy)))
		if mag > 1.0 {
			vx /= mag
			vy /= mag
		}
		moveX = vx
		moveY = vy
		turn = clampF32(a.analog[3]-a.analog[2], -1, 1)
	}

	a.prevHeldMask = curr
	return ActionFrame{
		HeldMask:             curr,
		PressedEdgeMask:      curr & (^prev),
		ReleasedEdgeMask:     (^curr) & prev,
		MoveX:                moveX,
		MoveY:                moveY,
		TurnRateNorm:         turn,
		TouchControlsVisible: a.ShouldShowTouchControls(nowMs),
		MovementAllowed:      allowMove,
		ActiveModality:       a.activeModality,
		Tick:                 a.tick,
	}
}
