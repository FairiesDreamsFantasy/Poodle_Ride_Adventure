// SPDX-License-Identifier: GPL-3.0-or-later
// CedellaInputController.swift — Swift Cedella emulated joystick & dual-action router

import Foundation

public final class CedellaInputController {
    public static let smoothRotDegPerSec: Double = 180.0
    public static let discreteSnapDeg: Double = 45.0

    public enum InputContext { case gameplay, storybookUI, inventoryUI, modalUI }
    public enum PadAAction { case none, jump, interact, uiConfirm }

    public private(set) var headingDeg: Double
    public private(set) var lastSector: Int
    public var keyboardConnected: Bool = false
    public var gamepadConnected: Bool = false
    public var context: InputContext = .gameplay

    public var touchDeckVisible: Bool { !keyboardConnected && !gamepadConnected }

    public init(initialHeadingDeg: Double = 0.0) {
        self.headingDeg = Self.wrapDeg(initialHeadingDeg)
        self.lastSector = Self.sectorFromDeg(self.headingDeg)
    }

    public static func wrapDeg(_ deg: Double) -> Double {
        let r = deg.truncatingRemainder(dividingBy: 360.0)
        return r < 0 ? r + 360.0 : r
    }

    public static func sectorFromDeg(_ deg: Double) -> Int {
        Int(floor((wrapDeg(deg) + 22.5) / 45.0)) % 8
    }

    public func stepSmoothRotation(num4Left: Bool, num6Right: Bool, dtSec: Double) -> Bool {
        guard context == .gameplay else { return false }
        let dir = (num6Right ? 1.0 : 0.0) - (num4Left ? 1.0 : 0.0)
        if dir != 0.0 {
            headingDeg = Self.wrapDeg(headingDeg + dir * Self.smoothRotDegPerSec * dtSec)
        }
        let sec = Self.sectorFromDeg(headingDeg)
        let changed = sec != lastSector
        lastSector = sec
        return changed
    }

    public func resolvePadA(pressedEdge: Bool, nearInteractable: Bool) -> PadAAction {
        guard pressedEdge else { return .none }
        if context != .gameplay { return .uiConfirm }
        return nearInteractable ? .interact : .jump
    }
}
