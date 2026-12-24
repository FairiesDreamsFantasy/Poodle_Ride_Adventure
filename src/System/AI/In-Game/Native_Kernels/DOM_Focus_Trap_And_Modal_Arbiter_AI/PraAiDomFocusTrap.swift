// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — DOM Focus Trap & Modal Input Arbiter AI (Swift)

import Foundation

public enum PraDomLayerKind: Int {
    case gameplay = 0
    case hudToolbar = 1
    case inventory = 2
    case storybook = 3
    case poodleSelect = 4
    case riderSelect = 5
    case touchCommands = 6
    case pauseMenu = 7
    case adInterstitial = 8
    case criticalAlert = 9

    public var priority: Int {
        switch self {
        case .gameplay: return 0
        case .hudToolbar: return 10
        case .inventory: return 30
        case .storybook: return 35
        case .poodleSelect: return 40
        case .riderSelect: return 45
        case .touchCommands: return 50
        case .pauseMenu: return 60
        case .adInterstitial: return 80
        case .criticalAlert: return 100
        }
    }

    public var isUiMode: Bool { self != .gameplay }
}

public enum PraDomKeyKind: Int {
    case arrowUp = 1
    case arrowDown = 2
    case arrowLeft = 3
    case arrowRight = 4
    case tab = 5
    case shiftTab = 6
    case enter = 7
    case space = 8
    case escape = 9
    case numpadJoystick = 10
    case gamepadA = 11
}

public enum PraDomInputRoute: Int {
    case blocked = 0
    case gameplayMove = 1
    case gameplayJump = 2
    case uiNavigate = 3
    case uiActivate = 4
    case uiDismiss = 5
    case focusCycle = 6
}

public struct PraDomFocusNode {
    public let nodeId: UInt32
    public let tabIndex: Int32
    public let enabled: Bool
    public let visible: Bool
    public let ariaHidden: Bool
    public let isHudControl: Bool
    public let rectX: Double
    public let rectY: Double
    public let rectW: Double
    public let rectH: Double

    public var isFocusable: Bool {
        enabled && visible && !ariaHidden && tabIndex >= 0 && rectW > 0.0 && rectH > 0.0
    }

    public var centerX: Double { rectX + 0.5 * rectW }
    public var centerY: Double { rectY + 0.5 * rectH }
}

public struct PraDomModalFrame {
    public let modalId: UInt32
    public let kind: PraDomLayerKind
    public let restoreNodeId: UInt32
    public var activeNodeId: UInt32
    public let trapFocus: Bool
    public let allowEscapeDismiss: Bool
    public let blocksGameplayArrows: Bool
    public let blocksCedellaNumpad: Bool
}

public struct PraDomDispatchDecision {
    public let route: PraDomInputRoute
    public let targetModalId: UInt32
    public let nextFocusNodeId: UInt32
    public let poodleMovementAllowed: Bool
    public let cedellaJoystickAllowed: Bool
    public let hudAboveCanvasValid: Bool
    public let confidenceScore: Double
}

public final class PraAiDomFocusTrap {
    public static let invalidNodeId: UInt32 = UInt32.max
    public static let maxDepth: Int = 16

    private var frames: [PraDomModalFrame] = []
    private let gameplayFocusId: UInt32
    private var transitions: UInt64 = 0

    public init(gameplayFocusId: UInt32 = 1) {
        self.gameplayFocusId = gameplayFocusId
    }

    public var depth: Int { frames.count }
    public var isGameplayBlocked: Bool { frames.contains { $0.blocksGameplayArrows } }

    public static func verifyHudAboveCanvas(nodes: [PraDomFocusNode], canvasTopPx: Double) -> Bool {
        guard canvasTopPx >= 0.0 else { return false }
        for node in nodes where node.isHudControl && node.visible {
            if (node.rectY + node.rectH) > canvasTopPx + 0.5 {
                return false
            }
        }
        return true
    }

    @discardableResult
    public func pushModal(
        modalId: UInt32,
        kind: PraDomLayerKind,
        restoreNodeId: UInt32,
        initialNodeId: UInt32,
        allowEscapeDismiss: Bool = true
    ) -> Bool {
        guard frames.count < Self.maxDepth, !frames.contains(where: { $0.modalId == modalId }) else {
            return false
        }
        let frame = PraDomModalFrame(
            modalId: modalId,
            kind: kind,
            restoreNodeId: restoreNodeId,
            activeNodeId: initialNodeId,
            trapFocus: kind != .gameplay && kind != .hudToolbar,
            allowEscapeDismiss: kind != .adInterstitial && allowEscapeDismiss,
            blocksGameplayArrows: kind.isUiMode,
            blocksCedellaNumpad: kind.isUiMode
        )
        var idx = frames.count
        while idx > 0 && frames[idx - 1].kind.priority > kind.priority {
            idx -= 1
        }
        frames.insert(frame, at: idx)
        transitions += 1
        return true
    }

    @discardableResult
    public func popModal() -> UInt32? {
        guard let popped = frames.popLast() else { return nil }
        transitions += 1
        if popped.restoreNodeId != Self.invalidNodeId {
            return popped.restoreNodeId
        }
        return frames.last?.activeNodeId ?? gameplayFocusId
    }

    public static func cycleFocusRing(nodes: [PraDomFocusNode], currentNodeId: UInt32, direction: Int) -> UInt32 {
        let ordered = nodes.enumerated()
            .filter { $0.element.isFocusable }
            .sorted { a, b in
                let aPos = a.element.tabIndex > 0
                let bPos = b.element.tabIndex > 0
                if aPos != bPos { return aPos }
                if aPos && a.element.tabIndex != b.element.tabIndex {
                    return a.element.tabIndex < b.element.tabIndex
                }
                return a.offset < b.offset
            }
            .map { $0.element }

        guard !ordered.isEmpty else { return invalidNodeId }
        guard let pos = ordered.firstIndex(where: { $0.nodeId == currentNodeId }) else {
            return direction >= 0 ? ordered.first!.nodeId : ordered.last!.nodeId
        }
        let next = direction >= 0
            ? (pos + 1) % ordered.count
            : (pos == 0 ? ordered.count - 1 : pos - 1)
        return ordered[next].nodeId
    }

    public static func spatialArrowTarget(nodes: [PraDomFocusNode], currentNodeId: UInt32, key: PraDomKeyKind) -> UInt32 {
        let dir: (Double, Double)
        switch key {
        case .arrowUp: dir = (0.0, -1.0)
        case .arrowDown: dir = (0.0, 1.0)
        case .arrowLeft: dir = (-1.0, 0.0)
        case .arrowRight: dir = (1.0, 0.0)
        default: return currentNodeId
        }
        guard let origin = nodes.first(where: { $0.nodeId == currentNodeId }) else {
            return cycleFocusRing(nodes: nodes, currentNodeId: invalidNodeId, direction: 1)
        }
        var bestId = currentNodeId
        var bestCost = Double.greatestFiniteMagnitude
        for cand in nodes where cand.nodeId != currentNodeId && cand.isFocusable {
            let dx = cand.centerX - origin.centerX
            let dy = cand.centerY - origin.centerY
            let primary = dx * dir.0 + dy * dir.1
            if primary <= 1.0 { continue }
            let ortho = abs(dx * (-dir.1) + dy * dir.0)
            let cost = primary + 2.25 * ortho + 0.002 * (dx * dx + dy * dy) / (primary + 1.0)
            if cost < bestCost {
                bestCost = cost
                bestId = cand.nodeId
            }
        }
        if bestId == currentNodeId {
            let step = (key == .arrowUp || key == .arrowLeft) ? -1 : 1
            return cycleFocusRing(nodes: nodes, currentNodeId: currentNodeId, direction: step)
        }
        return bestId
    }

    public func arbitrate(key: PraDomKeyKind, nodes: [PraDomFocusNode], canvasTopPx: Double) -> PraDomDispatchDecision {
        let hudOk = Self.verifyHudAboveCanvas(nodes: nodes, canvasTopPx: canvasTopPx)
        if !isGameplayBlocked {
            switch key {
            case .arrowUp, .arrowDown, .arrowLeft, .arrowRight, .numpadJoystick:
                return PraDomDispatchDecision(route: .gameplayMove, targetModalId: 0, nextFocusNodeId: gameplayFocusId,
                                              poodleMovementAllowed: true, cedellaJoystickAllowed: true,
                                              hudAboveCanvasValid: hudOk, confidenceScore: 1.0)
            case .space, .gamepadA:
                return PraDomDispatchDecision(route: .gameplayJump, targetModalId: 0, nextFocusNodeId: gameplayFocusId,
                                              poodleMovementAllowed: true, cedellaJoystickAllowed: true,
                                              hudAboveCanvasValid: hudOk, confidenceScore: 1.0)
            case .tab, .shiftTab:
                let nextId = Self.cycleFocusRing(nodes: nodes, currentNodeId: gameplayFocusId, direction: key == .tab ? 1 : -1)
                return PraDomDispatchDecision(route: .focusCycle, targetModalId: 0, nextFocusNodeId: nextId,
                                              poodleMovementAllowed: true, cedellaJoystickAllowed: true,
                                              hudAboveCanvasValid: hudOk, confidenceScore: 0.85)
            default:
                return PraDomDispatchDecision(route: .uiActivate, targetModalId: 0, nextFocusNodeId: gameplayFocusId,
                                              poodleMovementAllowed: true, cedellaJoystickAllowed: true,
                                              hudAboveCanvasValid: hudOk, confidenceScore: 0.50)
            }
        }
        let topIdx = frames.count - 1
        let modalId = frames[topIdx].modalId
        switch key {
        case .arrowUp, .arrowDown, .arrowLeft, .arrowRight:
            let nextId = Self.spatialArrowTarget(nodes: nodes, currentNodeId: frames[topIdx].activeNodeId, key: key)
            frames[topIdx].activeNodeId = nextId
            return PraDomDispatchDecision(route: .uiNavigate, targetModalId: modalId, nextFocusNodeId: nextId,
                                          poodleMovementAllowed: false, cedellaJoystickAllowed: false,
                                          hudAboveCanvasValid: hudOk, confidenceScore: 1.0)
        case .tab, .shiftTab:
            let nextId = Self.cycleFocusRing(nodes: nodes, currentNodeId: frames[topIdx].activeNodeId, direction: key == .tab ? 1 : -1)
            frames[topIdx].activeNodeId = nextId
            return PraDomDispatchDecision(route: .focusCycle, targetModalId: modalId, nextFocusNodeId: nextId,
                                          poodleMovementAllowed: false, cedellaJoystickAllowed: false,
                                          hudAboveCanvasValid: hudOk, confidenceScore: 0.95)
        case .enter, .space, .gamepadA:
            return PraDomDispatchDecision(route: .uiActivate, targetModalId: modalId, nextFocusNodeId: frames[topIdx].activeNodeId,
                                          poodleMovementAllowed: false, cedellaJoystickAllowed: false,
                                          hudAboveCanvasValid: hudOk, confidenceScore: 0.90)
        case .escape:
            if frames[topIdx].allowEscapeDismiss {
                let restored = popModal() ?? gameplayFocusId
                return PraDomDispatchDecision(route: .uiDismiss, targetModalId: modalId, nextFocusNodeId: restored,
                                              poodleMovementAllowed: false, cedellaJoystickAllowed: false,
                                              hudAboveCanvasValid: hudOk, confidenceScore: 1.0)
            }
            return PraDomDispatchDecision(route: .blocked, targetModalId: modalId, nextFocusNodeId: frames[topIdx].activeNodeId,
                                          poodleMovementAllowed: false, cedellaJoystickAllowed: false,
                                          hudAboveCanvasValid: hudOk, confidenceScore: 0.0)
        case .numpadJoystick:
            return PraDomDispatchDecision(route: .blocked, targetModalId: modalId, nextFocusNodeId: frames[topIdx].activeNodeId,
                                          poodleMovementAllowed: false, cedellaJoystickAllowed: false,
                                          hudAboveCanvasValid: hudOk, confidenceScore: 0.0)
        }
    }
}
