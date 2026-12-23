// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum PoodleViewportDevice: Int {
    case desktopLandscape = 0
    case mobilePhonePortrait = 1
    case tabletPortrait = 2
}

public enum PoodlePortraitScreenMode: Int {
    case retroUpper = 0
    case verticalFull = 1
}

public struct PoodleViewportRequest {
    public let device: PoodleViewportDevice
    public let screenMode: PoodlePortraitScreenMode
    public let viewportWidthPx: Double
    public let viewportHeightPx: Double
    public let menuBarCollapsed: Bool
    public let touchDeckExpanded: Bool
    public let keyboardConnected: Bool
    public let controllerConnected: Bool

    public init(
        device: PoodleViewportDevice,
        screenMode: PoodlePortraitScreenMode,
        viewportWidthPx: Double,
        viewportHeightPx: Double,
        menuBarCollapsed: Bool,
        touchDeckExpanded: Bool,
        keyboardConnected: Bool,
        controllerConnected: Bool
    ) {
        self.device = device
        self.screenMode = screenMode
        self.viewportWidthPx = viewportWidthPx
        self.viewportHeightPx = viewportHeightPx
        self.menuBarCollapsed = menuBarCollapsed
        self.touchDeckExpanded = touchDeckExpanded
        self.keyboardConnected = keyboardConnected
        self.controllerConnected = controllerConnected
    }
}

public struct PoodlePortraitLayout {
    public let menuBarHeightPx: Double
    public let hudTopPx: Double
    public let hudBottomPx: Double
    public let canvasTopPx: Double
    public let canvasHeightPx: Double
    public let touchDeckTopPx: Double
    public let touchDeckHeightPx: Double
    public let touchDeckVisible: Bool
    public let hudAboveCanvasValid: Bool
    public let zeroScrollValid: Bool
}

public enum PoodleHudPortraitBridge {
    public static func computeLayout(_ req: PoodleViewportRequest) -> PoodlePortraitLayout {
        let w = max(320.0, req.viewportWidthPx)
        let h = max(480.0, req.viewportHeightPx)
        let isPortraitMobile =
            req.device == .mobilePhonePortrait || req.device == .tabletPortrait

        let menuH: Double
        if req.menuBarCollapsed {
            menuH = 28.0
        } else if req.device == .tabletPortrait {
            menuH = 52.0
        } else {
            menuH = 44.0
        }

        let hudH: Double = req.device == .tabletPortrait ? 68.0 : 58.0
        let touchVis = isPortraitMobile && !(req.keyboardConnected || req.controllerConnected)

        let deckH: Double
        if touchVis {
            if req.touchDeckExpanded {
                let cap = req.device == .tabletPortrait ? 290.0 : 230.0
                deckH = min(h * 0.34, cap)
            } else {
                deckH = 132.0
            }
        } else {
            deckH = 0.0
        }

        let hudTop = menuH
        let hudBottom = hudTop + hudH
        let canvasTop = hudBottom
        let availCanvas = max(160.0, h - canvasTop - deckH)

        let canvasH: Double
        if isPortraitMobile && req.screenMode == .retroUpper {
            let retroH = max(180.0, w * 0.68)
            canvasH = min(availCanvas, retroH)
        } else {
            canvasH = availCanvas
        }

        let touchDeckTop = canvasTop + availCanvas
        return PoodlePortraitLayout(
            menuBarHeightPx: menuH,
            hudTopPx: hudTop,
            hudBottomPx: hudBottom,
            canvasTopPx: canvasTop,
            canvasHeightPx: canvasH,
            touchDeckTopPx: touchDeckTop,
            touchDeckHeightPx: deckH,
            touchDeckVisible: touchVis,
            hudAboveCanvasValid: hudBottom <= canvasTop + 1e-9,
            zeroScrollValid: (touchDeckTop + deckH) <= (h + 1e-9)
        )
    }
}
