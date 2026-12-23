// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Multi-Touch Tracker & Touch Deck Runtime (Go)

package touchkernel

import "math"

const (
	MaxPointers        = 10
	MaxButtons         = 16
	PalmRejectRadiusPx = 42.0
	VelocityAlpha      = 0.35
)

type ZoneRole uint8

const (
	ZoneNone ZoneRole = iota
	ZoneThumbstick
	ZoneActionButton
	ZoneDeckToggle
	ZonePauseButton
)

type ButtonRect struct {
	ActionId         uint16
	Role             ZoneRole
	X                float64
	Y                float64
	Width            float64
	Height           float64
	RequiresExpanded bool
}

type ThumbstickZone struct {
	CenterX         float64
	CenterY         float64
	OuterRadiusPx   float64
	InnerDeadzonePx float64
}

type DeckFrame struct {
	StickX               float64
	StickY               float64
	StickMagnitude       float64
	ActiveButtonMask     uint32
	ActiveFingerCount    uint8
	SuppressedByHardware bool
}

type touchSlot struct {
	active       bool
	palmRejected bool
	pointerId    int32
	currX        float64
	currY        float64
	velX         float64
	velY         float64
	lastTsMs     float64
	role         ZoneRole
	actionId     uint16
}

type TouchTracker struct {
	slots             [MaxPointers]touchSlot
	buttons           [MaxButtons]ButtonRect
	buttonCount       int
	stick             ThumbstickZone
	deckExpanded      bool
	hardwareConnected bool
}

func NewTouchTracker(stick ThumbstickZone) *TouchTracker {
	if stick.OuterRadiusPx < 16.0 {
		stick.OuterRadiusPx = 64.0
	}
	if stick.InnerDeadzonePx < 0.0 {
		stick.InnerDeadzonePx = 8.0
	}
	return &TouchTracker{stick: stick}
}

func (t *TouchTracker) SetHardwareConnected(connected bool) {
	t.hardwareConnected = connected
	if connected {
		t.slots = [MaxPointers]touchSlot{}
	}
}

func (t *TouchTracker) SetDeckExpanded(expanded bool) {
	t.deckExpanded = expanded
}

func (t *TouchTracker) RegisterButton(btn ButtonRect) bool {
	if t.buttonCount >= MaxButtons {
		return false
	}
	t.buttons[t.buttonCount] = btn
	t.buttonCount++
	return true
}

func (t *TouchTracker) findPointer(id int32) int {
	for i := 0; i < MaxPointers; i++ {
		if t.slots[i].active && t.slots[i].pointerId == id {
			return i
		}
	}
	return -1
}

func (t *TouchTracker) findFree() int {
	for i := 0; i < MaxPointers; i++ {
		if !t.slots[i].active {
			return i
		}
	}
	return -1
}

func (t *TouchTracker) PointerDown(pointerId int32, x, y, radiusPx, tsMs float64) bool {
	if t.hardwareConnected {
		return false
	}
	idx := t.findPointer(pointerId)
	if idx < 0 {
		idx = t.findFree()
	}
	if idx < 0 {
		return false
	}

	palm := radiusPx > PalmRejectRadiusPx
	slot := touchSlot{
		active:       true,
		palmRejected: palm,
		pointerId:    pointerId,
		currX:        x,
		currY:        y,
		lastTsMs:     tsMs,
		role:         ZoneNone,
	}

	if !palm {
		dx := x - t.stick.CenterX
		dy := y - t.stick.CenterY
		hitR := t.stick.OuterRadiusPx * 1.25
		if (dx*dx + dy*dy) <= (hitR * hitR) {
			slot.role = ZoneThumbstick
		} else {
			for i := 0; i < t.buttonCount; i++ {
				b := t.buttons[i]
				if b.RequiresExpanded && !t.deckExpanded {
					continue
				}
				if x >= b.X && x <= (b.X+b.Width) && y >= b.Y && y <= (b.Y+b.Height) {
					slot.role = b.Role
					slot.actionId = b.ActionId
					break
				}
			}
		}
	}

	t.slots[idx] = slot
	return true
}

func (t *TouchTracker) PointerMove(pointerId int32, x, y, radiusPx, tsMs float64) bool {
	if t.hardwareConnected {
		return false
	}
	idx := t.findPointer(pointerId)
	if idx < 0 {
		return false
	}
	slot := &t.slots[idx]
	dtMs := tsMs - slot.lastTsMs
	if dtMs > 0.5 {
		dtSec := dtMs / 1000.0
		vx := (x - slot.currX) / dtSec
		vy := (y - slot.currY) / dtSec
		slot.velX += VelocityAlpha * (vx - slot.velX)
		slot.velY += VelocityAlpha * (vy - slot.velY)
	}
	slot.currX = x
	slot.currY = y
	slot.lastTsMs = tsMs
	if radiusPx > PalmRejectRadiusPx {
		slot.palmRejected = true
	}
	return true
}

func (t *TouchTracker) PointerUp(pointerId int32) bool {
	idx := t.findPointer(pointerId)
	if idx < 0 {
		return false
	}
	t.slots[idx] = touchSlot{}
	return true
}

func (t *TouchTracker) Evaluate() DeckFrame {
	if t.hardwareConnected {
		return DeckFrame{SuppressedByHardware: true}
	}
	var frame DeckFrame
	span := math.Max(1.0, t.stick.OuterRadiusPx-t.stick.InnerDeadzonePx)
	for i := 0; i < MaxPointers; i++ {
		s := t.slots[i]
		if !s.active || s.palmRejected {
			continue
		}
		frame.ActiveFingerCount++
		if s.role == ZoneThumbstick {
			dx := s.currX - t.stick.CenterX
			dy := s.currY - t.stick.CenterY
			dist := math.Hypot(dx, dy)
			if dist > t.stick.InnerDeadzonePx && dist > 1e-5 {
				norm := math.Max(0.0, math.Min(1.0, (dist-t.stick.InnerDeadzonePx)/span))
				frame.StickX = (dx / dist) * norm
				frame.StickY = (dy / dist) * norm
				frame.StickMagnitude = norm
			}
		} else if s.role != ZoneNone && s.actionId < 32 {
			frame.ActiveButtonMask |= (1 << s.actionId)
		}
	}
	return frame
}
