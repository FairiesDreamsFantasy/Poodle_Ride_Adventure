// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — DOM Focus Trap & Modal Input Arbiter AI (Go)

package domfocustrap

import (
	"math"
	"sort"
)

const (
	InvalidNodeID uint32 = 0xFFFFFFFF
	MaxStackDepth int    = 16
)

type LayerKind uint8

const (
	LayerGameplay LayerKind = iota
	LayerHudToolbar
	LayerInventory
	LayerStorybook
	LayerPoodleSelect
	LayerRiderSelect
	LayerTouchCommands
	LayerPauseMenu
	LayerAdInterstitial
	LayerCriticalAlert
)

type KeyKind uint8

const (
	KeyArrowUp KeyKind = iota + 1
	KeyArrowDown
	KeyArrowLeft
	KeyArrowRight
	KeyTab
	KeyShiftTab
	KeyEnter
	KeySpace
	KeyEscape
	KeyNumpadJoystick
	KeyGamepadA
)

type InputRoute uint8

const (
	RouteBlocked InputRoute = iota
	RouteGameplayMove
	RouteGameplayJump
	RouteUiNavigate
	RouteUiActivate
	RouteUiDismiss
	RouteFocusCycle
)

type FocusNode struct {
	NodeID       uint32
	TabIndex     int32
	Enabled      bool
	Visible      bool
	AriaHidden   bool
	IsHudControl bool
	RectX        float64
	RectY        float64
	RectW        float64
	RectH        float64
}

func (n FocusNode) IsFocusable() bool {
	return n.Enabled && n.Visible && !n.AriaHidden && n.TabIndex >= 0 && n.RectW > 0 && n.RectH > 0
}

func (n FocusNode) Center() (float64, float64) {
	return n.RectX + 0.5*n.RectW, n.RectY + 0.5*n.RectH
}

type ModalFrame struct {
	ModalID              uint32
	Kind                 LayerKind
	RestoreNodeID        uint32
	ActiveNodeID         uint32
	TrapFocus            bool
	AllowEscapeDismiss   bool
	BlocksGameplayArrows bool
	BlocksCedellaNumpad  bool
}

type DispatchDecision struct {
	Route                  InputRoute
	TargetModalID          uint32
	NextFocusNodeID        uint32
	PoodleMovementAllowed  bool
	CedellaJoystickAllowed bool
	HudAboveCanvasValid    bool
	ConfidenceScore        float64
}

type ModalFocusArbiter struct {
	frames          []ModalFrame
	gameplayFocusID uint32
	transitions     uint64
}

func NewModalFocusArbiter(gameplayFocusID uint32) *ModalFocusArbiter {
	return &ModalFocusArbiter{
		frames:          make([]ModalFrame, 0, MaxStackDepth),
		gameplayFocusID: gameplayFocusID,
	}
}

func LayerPriority(kind LayerKind) int {
	switch kind {
	case LayerGameplay:
		return 0
	case LayerHudToolbar:
		return 10
	case LayerInventory:
		return 30
	case LayerStorybook:
		return 35
	case LayerPoodleSelect:
		return 40
	case LayerRiderSelect:
		return 45
	case LayerTouchCommands:
		return 50
	case LayerPauseMenu:
		return 60
	case LayerAdInterstitial:
		return 80
	case LayerCriticalAlert:
		return 100
	default:
		return -1
	}
}

func IsUiModeLayer(kind LayerKind) bool {
	return kind != LayerGameplay
}

func VerifyHudAboveCanvas(nodes []FocusNode, canvasTopPx float64) bool {
	if canvasTopPx < 0 {
		return false
	}
	for _, n := range nodes {
		if n.IsHudControl && n.Visible && (n.RectY+n.RectH) > canvasTopPx+0.5 {
			return false
		}
	}
	return true
}

func (a *ModalFocusArbiter) PushModal(modalID uint32, kind LayerKind, restoreID, initialID uint32, allowEsc bool) bool {
	if len(a.frames) >= MaxStackDepth {
		return false
	}
	for _, f := range a.frames {
		if f.ModalID == modalID {
			return false
		}
	}
	frame := ModalFrame{
		ModalID:              modalID,
		Kind:                 kind,
		RestoreNodeID:        restoreID,
		ActiveNodeID:         initialID,
		TrapFocus:            kind != LayerGameplay && kind != LayerHudToolbar,
		AllowEscapeDismiss:   kind != LayerAdInterstitial && allowEsc,
		BlocksGameplayArrows: IsUiModeLayer(kind),
		BlocksCedellaNumpad:  IsUiModeLayer(kind),
	}
	prio := LayerPriority(kind)
	idx := len(a.frames)
	for idx > 0 && LayerPriority(a.frames[idx-1].Kind) > prio {
		idx--
	}
	a.frames = append(a.frames, ModalFrame{})
	copy(a.frames[idx+1:], a.frames[idx:])
	a.frames[idx] = frame
	a.transitions++
	return true
}

func (a *ModalFocusArbiter) PopModal() (uint32, bool) {
	if len(a.frames) == 0 {
		return a.gameplayFocusID, false
	}
	popped := a.frames[len(a.frames)-1]
	a.frames = a.frames[:len(a.frames)-1]
	a.transitions++
	if popped.RestoreNodeID != InvalidNodeID {
		return popped.RestoreNodeID, true
	}
	if len(a.frames) > 0 {
		return a.frames[len(a.frames)-1].ActiveNodeID, true
	}
	return a.gameplayFocusID, true
}

func (a *ModalFocusArbiter) IsGameplayBlocked() bool {
	for _, f := range a.frames {
		if f.BlocksGameplayArrows {
			return true
		}
	}
	return false
}

func CycleFocusRing(nodes []FocusNode, currentNodeID uint32, direction int) uint32 {
	type indexed struct {
		idx  int
		node FocusNode
	}
	valid := make([]indexed, 0, len(nodes))
	for i, n := range nodes {
		if n.IsFocusable() {
			valid = append(valid, indexed{idx: i, node: n})
		}
	}
	if len(valid) == 0 {
		return InvalidNodeID
	}
	sort.SliceStable(valid, func(i, j int) bool {
		aPos := valid[i].node.TabIndex > 0
		bPos := valid[j].node.TabIndex > 0
		if aPos != bPos {
			return aPos
		}
		if aPos && valid[i].node.TabIndex != valid[j].node.TabIndex {
			return valid[i].node.TabIndex < valid[j].node.TabIndex
		}
		return valid[i].idx < valid[j].idx
	})
	pos := -1
	for i, item := range valid {
		if item.node.NodeID == currentNodeID {
			pos = i
			break
		}
	}
	if pos < 0 {
		if direction >= 0 {
			return valid[0].node.NodeID
		}
		return valid[len(valid)-1].node.NodeID
	}
	if direction >= 0 {
		return valid[(pos+1)%len(valid)].node.NodeID
	}
	if pos == 0 {
		return valid[len(valid)-1].node.NodeID
	}
	return valid[pos-1].node.NodeID
}

func SpatialArrowTarget(nodes []FocusNode, currentNodeID uint32, key KeyKind) uint32 {
	var ux, uy float64
	switch key {
	case KeyArrowUp:
		uy = -1
	case KeyArrowDown:
		uy = 1
	case KeyArrowLeft:
		ux = -1
	case KeyArrowRight:
		ux = 1
	default:
		return currentNodeID
	}
	originIdx := -1
	for i, n := range nodes {
		if n.NodeID == currentNodeID {
			originIdx = i
			break
		}
	}
	if originIdx < 0 {
		return CycleFocusRing(nodes, InvalidNodeID, 1)
	}
	ox, oy := nodes[originIdx].Center()
	bestID := currentNodeID
	bestCost := math.MaxFloat64
	for _, cand := range nodes {
		if cand.NodeID == currentNodeID || !cand.IsFocusable() {
			continue
		}
		cx, cy := cand.Center()
		dx, dy := cx-ox, cy-oy
		primary := dx*ux + dy*uy
		if primary <= 1.0 {
			continue
		}
		ortho := math.Abs(dx*(-uy) + dy*ux)
		cost := primary + 2.25*ortho + 0.002*(dx*dx+dy*dy)/(primary+1.0)
		if cost < bestCost {
			bestCost = cost
			bestID = cand.NodeID
		}
	}
	if bestID == currentNodeID {
		step := 1
		if key == KeyArrowUp || key == KeyArrowLeft {
			step = -1
		}
		return CycleFocusRing(nodes, currentNodeID, step)
	}
	return bestID
}

func (a *ModalFocusArbiter) Arbitrate(key KeyKind, nodes []FocusNode, canvasTopPx float64) DispatchDecision {
	hudOK := VerifyHudAboveCanvas(nodes, canvasTopPx)
	if !a.IsGameplayBlocked() {
		switch key {
		case KeyArrowUp, KeyArrowDown, KeyArrowLeft, KeyArrowRight, KeyNumpadJoystick:
			return DispatchDecision{RouteGameplayMove, 0, a.gameplayFocusID, true, true, hudOK, 1.0}
		case KeySpace, KeyGamepadA:
			return DispatchDecision{RouteGameplayJump, 0, a.gameplayFocusID, true, true, hudOK, 1.0}
		case KeyTab, KeyShiftTab:
			dir := 1
			if key == KeyShiftTab {
				dir = -1
			}
			return DispatchDecision{RouteFocusCycle, 0, CycleFocusRing(nodes, a.gameplayFocusID, dir), true, true, hudOK, 0.85}
		default:
			return DispatchDecision{RouteUiActivate, 0, a.gameplayFocusID, true, true, hudOK, 0.50}
		}
	}
	top := &a.frames[len(a.frames)-1]
	switch key {
	case KeyArrowUp, KeyArrowDown, KeyArrowLeft, KeyArrowRight:
		top.ActiveNodeID = SpatialArrowTarget(nodes, top.ActiveNodeID, key)
		return DispatchDecision{RouteUiNavigate, top.ModalID, top.ActiveNodeID, false, false, hudOK, 1.0}
	case KeyTab, KeyShiftTab:
		dir := 1
		if key == KeyShiftTab {
			dir = -1
		}
		top.ActiveNodeID = CycleFocusRing(nodes, top.ActiveNodeID, dir)
		return DispatchDecision{RouteFocusCycle, top.ModalID, top.ActiveNodeID, false, false, hudOK, 0.95}
	case KeyEnter, KeySpace, KeyGamepadA:
		return DispatchDecision{RouteUiActivate, top.ModalID, top.ActiveNodeID, false, false, hudOK, 0.90}
	case KeyEscape:
		if top.AllowEscapeDismiss {
			restored, _ := a.PopModal()
			return DispatchDecision{RouteUiDismiss, top.ModalID, restored, false, false, hudOK, 1.0}
		}
		return DispatchDecision{RouteBlocked, top.ModalID, top.ActiveNodeID, false, false, hudOK, 0.0}
	default:
		return DispatchDecision{RouteBlocked, top.ModalID, top.ActiveNodeID, false, false, hudOK, 0.0}
	}
}
