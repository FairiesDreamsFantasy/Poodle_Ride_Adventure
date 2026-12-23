// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum RiderInputFormFactor: Int {
    case desktop = 0
    case phonePortrait = 1
    case tabletPortrait = 2
}

public enum RiderUiScreenContext: Int {
    case playArea = 0
    case riderSelect = 1
    case poodleSelect = 2
    case storybookOrInventory = 3
}

public enum RiderControllerAction: Int {
    case none = 0
    case jump = 1
    case interact = 2
    case uiNavigate = 3
    case cedellaSmoothMove = 4
    case discreteArrowStep = 5
}

public struct RiderControlRouterInput {
    public let formFactor: RiderInputFormFactor
    public let screenContext: RiderUiScreenContext
    public let keyboardConnected: Bool
    public let controllerConnected: Bool
    public let aButtonPressed: Bool
    public let interactableInRange: Bool
    public let arrowKeyPressed: Bool
    public let cedellaNumpadActive: Bool
    public let numpadTurnAxis: Double
    public let deltaSec: Double
}

public struct RiderControlRouterOutput {
    public let primaryAction: RiderControllerAction
    public let touchControlsVisible: Bool
    public let touchCommandsModalAvailable: Bool
    public let arrowMovesCharacter: Bool
    public let bypassGridSnapping: Bool
    public let smoothYawDeltaDeg: Double
}

public enum RiderControlRouter {
    public static func routeInput(_ input: RiderControlRouterInput) -> RiderControlRouterOutput {
        let isMobile = input.formFactor == .phonePortrait || input.formFactor == .tabletPortrait
        let touchVis = isMobile && !(input.keyboardConnected || input.controllerConnected)
        let inPlay = input.screenContext == .playArea
        let inUiOverlay = input.screenContext == .storybookOrInventory

        var action: RiderControllerAction = .none
        var arrowMoves = false
        var bypassSnap = false
        var yawDelta = 0.0

        if input.aButtonPressed {
            if inPlay {
                action = input.interactableInRange ? .interact : .jump
            } else {
                action = .uiNavigate
            }
        } else if input.cedellaNumpadActive && inPlay {
            action = .cedellaSmoothMove
            bypassSnap = true
            let dt = max(0.0, min(0.25, input.deltaSec))
            let axis = max(-1.0, min(1.0, input.numpadTurnAxis))
            yawDelta = axis * 180.0 * dt
        } else if input.arrowKeyPressed {
            if inUiOverlay || !inPlay {
                action = .uiNavigate
                arrowMoves = false
            } else {
                action = .discreteArrowStep
                arrowMoves = true
            }
        }

        return RiderControlRouterOutput(
            primaryAction: action,
            touchControlsVisible: touchVis,
            touchCommandsModalAvailable: isMobile,
            arrowMovesCharacter: arrowMoves,
            bypassGridSnapping: bypassSnap,
            smoothYawDeltaDeg: yawDelta
        )
    }

    public static func shouldAnnounce45Deg(prevYawDeg: Double, nextYawDeg: Double) -> Bool {
        func wrap360(_ d: Double) -> Double {
            let r = d.truncatingRemainder(dividingBy: 360.0)
            return r < 0.0 ? r + 360.0 : r
        }
        let p = Int(floor(wrap360(prevYawDeg) / 45.0))
        let n = Int(floor(wrap360(nextYawDeg) / 45.0))
        return p != n
    }
}
