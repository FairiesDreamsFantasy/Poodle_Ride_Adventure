// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — UI Play Area & Mobile Portrait AI (Swift)

import Foundation

public enum ViewportClass: UInt8 {
    case landscape = 0
    case phonePortrait = 1
    case tabletPortrait = 2
}

public enum PortraitScreenMode: UInt8 {
    case retroUpperLandscape = 0
    case fullVertical = 1
}

public struct PortraitInput {
    public let viewportW: Double
    public let viewportH: Double
    public let safeTop: Double
    public let safeBottom: Double
    public let portraitMode: PortraitScreenMode
    public let menuBarCollapsed: Bool
    public let touchDeckExpanded: Bool
    public let keyboardConnected: Bool
    public let controllerConnected: Bool
    public let touchCapable: Bool
}

public struct PortraitLayout {
    public let viewClass: ViewportClass
    public let menuBarH: Double
    public let hudTopY: Double
    public let hudH: Double
    public let canvasTopY: Double
    public let canvasW: Double
    public let canvasH: Double
    public let touchDeckTopY: Double
    public let touchDeckH: Double
    public let showTouchControls: Bool
    public let showTouchCommandsBtn: Bool
    public let speakerGrillsForbidden: Bool
    public let hudAboveCanvasValid: Bool
    public let fitsWithoutScroll: Bool
}

public enum MobilePortraitLayoutEngine {
    public static let tabletMinWidthPx: Double = 600.0
    public static let touchMinTargetPx: Double = 44.0

    public static func classify(width w: Double, height h: Double) -> ViewportClass {
        if w >= h { return .landscape }
        return w >= tabletMinWidthPx ? .tabletPortrait : .phonePortrait
    }

    public static func shouldShowTouch(touchCapable: Bool, keyboardConnected: Bool, controllerConnected: Bool) -> Bool {
        touchCapable && !keyboardConnected && !controllerConnected
    }

    public static func verifyHudAboveCanvas(hudTopY: Double, hudH: Double, canvasTopY: Double) -> Bool {
        (hudTopY + hudH) <= (canvasTopY + 1e-6)
    }

    public static func solve(_ input: PortraitInput) -> PortraitLayout {
        guard input.viewportW > 0.0, input.viewportH > 0.0 else {
            return PortraitLayout(viewClass: .landscape, menuBarH: 0, hudTopY: 0, hudH: 0, canvasTopY: 0, canvasW: 0, canvasH: 0, touchDeckTopY: 0, touchDeckH: 0, showTouchControls: false, showTouchCommandsBtn: false, speakerGrillsForbidden: true, hudAboveCanvasValid: false, fitsWithoutScroll: false)
        }
        let vc = classify(width: input.viewportW, height: input.viewportH)
        let showTouch = shouldShowTouch(touchCapable: input.touchCapable, keyboardConnected: input.keyboardConnected, controllerConnected: input.controllerConnected)
        let showCmd = input.touchCapable && vc != .landscape

        let safeT = max(0.0, input.safeTop)
        let safeB = max(0.0, input.safeBottom)
        let usableH = max(180.0, input.viewportH - safeT - safeB)

        let menuH = input.menuBarCollapsed ? 28.0 : (vc == .tabletPortrait ? 48.0 : 42.0)
        let hudH = vc == .phonePortrait ? 46.0 : 54.0
        var deckH = 0.0
        if showTouch && vc != .landscape {
            deckH = input.touchDeckExpanded
                ? (vc == .tabletPortrait ? 220.0 : 186.0)
                : (vc == .tabletPortrait ? 148.0 : 128.0)
        }

        var remH = usableH - menuH - hudH - deckH
        if remH < 120.0 {
            deckH = max(0.0, deckH - (120.0 - remH))
            remH = usableH - menuH - hudH - deckH
        }

        let hudTopY = safeT + menuH
        let canvasTopY = hudTopY + hudH
        let canvasW: Double
        let canvasH: Double

        if vc == .landscape || input.portraitMode == .fullVertical {
            canvasW = input.viewportW
            canvasH = remH
        } else {
            var targetW = input.viewportW - (vc == .tabletPortrait ? 24.0 : 12.0)
            var targetH = targetW * 0.68
            if targetH > remH {
                targetH = remH
                targetW = max(220.0, min(input.viewportW, targetH / 0.68))
            }
            canvasW = targetW
            canvasH = targetH
        }

        let deckTopY = input.viewportH - safeB - deckH
        let hudValid = verifyHudAboveCanvas(hudTopY: hudTopY, hudH: hudH, canvasTopY: canvasTopY)
        let fits = (safeT + menuH + hudH + canvasH + deckH + safeB) <= (input.viewportH + 1e-3)
        return PortraitLayout(viewClass: vc, menuBarH: menuH, hudTopY: hudTopY, hudH: hudH, canvasTopY: canvasTopY, canvasW: canvasW, canvasH: canvasH, touchDeckTopY: deckTopY, touchDeckH: deckH, showTouchControls: showTouch, showTouchCommandsBtn: showCmd, speakerGrillsForbidden: true, hudAboveCanvasValid: hudValid, fitsWithoutScroll: fits)
    }
}
