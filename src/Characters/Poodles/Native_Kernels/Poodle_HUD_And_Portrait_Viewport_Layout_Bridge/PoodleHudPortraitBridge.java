// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.poodles.hud;

public final class PoodleHudPortraitBridge {
    public enum ViewportDevice {
        DESKTOP_LANDSCAPE,
        MOBILE_PHONE_PORTRAIT,
        TABLET_PORTRAIT
    }

    public enum PortraitScreenMode {
        RETRO_UPPER,
        VERTICAL_FULL
    }

    public record ViewportRequest(
        ViewportDevice device,
        PortraitScreenMode screenMode,
        double viewportWidthPx,
        double viewportHeightPx,
        boolean menuBarCollapsed,
        boolean touchDeckExpanded,
        boolean keyboardConnected,
        boolean controllerConnected
    ) {}

    public record PortraitLayout(
        double menuBarHeightPx,
        double hudTopPx,
        double hudBottomPx,
        double canvasTopPx,
        double canvasHeightPx,
        double touchDeckTopPx,
        double touchDeckHeightPx,
        boolean touchDeckVisible,
        boolean hudAboveCanvasValid,
        boolean zeroScrollValid
    ) {}

    private PoodleHudPortraitBridge() {}

    public static PortraitLayout computeLayout(ViewportRequest req) {
        double w = Math.max(320.0, req.viewportWidthPx());
        double h = Math.max(480.0, req.viewportHeightPx());
        boolean isPortraitMobile =
            req.device() == ViewportDevice.MOBILE_PHONE_PORTRAIT
                || req.device() == ViewportDevice.TABLET_PORTRAIT;

        double menuH = req.menuBarCollapsed()
            ? 28.0
            : (req.device() == ViewportDevice.TABLET_PORTRAIT ? 52.0 : 44.0);
        double hudH = req.device() == ViewportDevice.TABLET_PORTRAIT ? 68.0 : 58.0;

        boolean touchVisible =
            isPortraitMobile && !(req.keyboardConnected() || req.controllerConnected());
        double deckH = 0.0;
        if (touchVisible) {
            if (req.touchDeckExpanded()) {
                double maxDeck = req.device() == ViewportDevice.TABLET_PORTRAIT ? 290.0 : 230.0;
                deckH = Math.min(h * 0.34, maxDeck);
            } else {
                deckH = 132.0;
            }
        }

        double hudTop = menuH;
        double hudBottom = hudTop + hudH;
        double canvasTop = hudBottom;
        double availCanvas = Math.max(160.0, h - canvasTop - deckH);

        double canvasH = availCanvas;
        if (isPortraitMobile && req.screenMode() == PortraitScreenMode.RETRO_UPPER) {
            double retroH = Math.max(180.0, w * 0.68);
            canvasH = Math.min(availCanvas, retroH);
        }

        double touchDeckTop = canvasTop + availCanvas;
        return new PortraitLayout(
            menuH,
            hudTop,
            hudBottom,
            canvasTop,
            canvasH,
            touchDeckTop,
            deckH,
            touchVisible,
            hudBottom <= canvasTop + 1e-9,
            (touchDeckTop + deckH) <= (h + 1e-9)
        );
    }
}
