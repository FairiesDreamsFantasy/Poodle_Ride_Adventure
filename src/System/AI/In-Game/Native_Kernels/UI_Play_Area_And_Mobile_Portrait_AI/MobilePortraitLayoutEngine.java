// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — UI Play Area & Mobile Portrait AI (Java)

package com.poodlerideadventure.ai.portrait;

public final class MobilePortraitLayoutEngine {
    public static final double TABLET_MIN_WIDTH_PX = 600.0;
    public static final double TOUCH_MIN_TARGET_PX = 44.0;

    public enum ViewportClass {
        LANDSCAPE, PHONE_PORTRAIT, TABLET_PORTRAIT
    }

    public enum PortraitScreenMode {
        RETRO_UPPER_LANDSCAPE, FULL_VERTICAL
    }

    public record PortraitInput(
        double viewportW, double viewportH, double safeTop, double safeBottom,
        PortraitScreenMode portraitMode, boolean menuBarCollapsed, boolean touchDeckExpanded,
        boolean keyboardConnected, boolean controllerConnected, boolean touchCapable
    ) {}

    public record PortraitLayout(
        ViewportClass viewClass, double menuBarH, double hudTopY, double hudH,
        double canvasTopY, double canvasW, double canvasH, double touchDeckTopY,
        double touchDeckH, boolean showTouchControls, boolean showTouchCommandsBtn,
        boolean speakerGrillsForbidden, boolean hudAboveCanvasValid, boolean fitsWithoutScroll
    ) {}

    public static ViewportClass classify(double w, double h) {
        if (w >= h) return ViewportClass.LANDSCAPE;
        return w >= TABLET_MIN_WIDTH_PX ? ViewportClass.TABLET_PORTRAIT : ViewportClass.PHONE_PORTRAIT;
    }

    public static boolean shouldShowTouch(boolean touchCapable, boolean kbConnected, boolean ctrlConnected) {
        return touchCapable && !kbConnected && !ctrlConnected;
    }

    public static boolean verifyHudAboveCanvas(double hudTopY, double hudH, double canvasTopY) {
        return (hudTopY + hudH) <= (canvasTopY + 1e-6);
    }

    public static PortraitLayout solve(PortraitInput in) {
        if (in.viewportW() <= 0.0 || in.viewportH() <= 0.0) {
            return new PortraitLayout(ViewportClass.LANDSCAPE, 0, 0, 0, 0, 0, 0, 0, 0, false, false, true, false, false);
        }
        ViewportClass vc = classify(in.viewportW(), in.viewportH());
        boolean showTouch = shouldShowTouch(in.touchCapable(), in.keyboardConnected(), in.controllerConnected());
        boolean showCmd = in.touchCapable() && vc != ViewportClass.LANDSCAPE;

        double safeT = Math.max(0.0, in.safeTop());
        double safeB = Math.max(0.0, in.safeBottom());
        double usableH = Math.max(180.0, in.viewportH() - safeT - safeB);

        double menuH = in.menuBarCollapsed() ? 28.0 : (vc == ViewportClass.TABLET_PORTRAIT ? 48.0 : 42.0);
        double hudH = vc == ViewportClass.PHONE_PORTRAIT ? 46.0 : 54.0;
        double deckH = 0.0;
        if (showTouch && vc != ViewportClass.LANDSCAPE) {
            deckH = in.touchDeckExpanded()
                ? (vc == ViewportClass.TABLET_PORTRAIT ? 220.0 : 186.0)
                : (vc == ViewportClass.TABLET_PORTRAIT ? 148.0 : 128.0);
        }

        double remH = usableH - menuH - hudH - deckH;
        if (remH < 120.0) {
            deckH = Math.max(0.0, deckH - (120.0 - remH));
            remH = usableH - menuH - hudH - deckH;
        }

        double hudTopY = safeT + menuH;
        double canvasTopY = hudTopY + hudH;
        double canvasW, canvasH;

        if (vc == ViewportClass.LANDSCAPE || in.portraitMode() == PortraitScreenMode.FULL_VERTICAL) {
            canvasW = in.viewportW();
            canvasH = remH;
        } else {
            double targetW = in.viewportW() - (vc == ViewportClass.TABLET_PORTRAIT ? 24.0 : 12.0);
            double targetH = targetW * 0.68;
            if (targetH > remH) {
                targetH = remH;
                targetW = Math.max(220.0, Math.min(in.viewportW(), targetH / 0.68));
            }
            canvasW = targetW;
            canvasH = targetH;
        }

        double deckTopY = in.viewportH() - safeB - deckH;
        boolean hudValid = verifyHudAboveCanvas(hudTopY, hudH, canvasTopY);
        boolean fits = (safeT + menuH + hudH + canvasH + deckH + safeB) <= (in.viewportH() + 1e-3);
        return new PortraitLayout(vc, menuH, hudTopY, hudH, canvasTopY, canvasW, canvasH, deckTopY, deckH, showTouch, showCmd, true, hudValid, fits);
    }
}
