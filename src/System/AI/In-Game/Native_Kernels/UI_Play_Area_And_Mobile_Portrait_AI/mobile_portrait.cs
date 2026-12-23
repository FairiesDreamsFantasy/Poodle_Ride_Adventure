// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — UI Play Area & Mobile Portrait AI (C# 12)

using System;

namespace PoodleRideAdventure.System.AI.Portrait
{
    public enum ViewportClass : byte
    {
        Landscape = 0,
        PhonePortrait = 1,
        TabletPortrait = 2
    }

    public enum PortraitScreenMode : byte
    {
        RetroUpperLandscape = 0,
        FullVertical = 1
    }

    public readonly record struct PortraitInput(
        double ViewportW,
        double ViewportH,
        double SafeTop,
        double SafeBottom,
        PortraitScreenMode PortraitMode,
        bool MenuBarCollapsed,
        bool TouchDeckExpanded,
        bool KeyboardConnected,
        bool ControllerConnected,
        bool TouchCapable);

    public readonly record struct PortraitLayout(
        ViewportClass ViewClass,
        double MenuBarH,
        double HudTopY,
        double HudH,
        double CanvasTopY,
        double CanvasW,
        double CanvasH,
        double TouchDeckTopY,
        double TouchDeckH,
        bool ShowTouchControls,
        bool ShowTouchCommandsBtn,
        bool SpeakerGrillsForbidden,
        bool HudAboveCanvasValid,
        bool FitsWithoutScroll);

    public static class MobilePortraitLayoutEngine
    {
        public const double TabletMinWidthPx = 600.0;
        public const double TouchMinTargetPx = 44.0;

        public static ViewportClass Classify(double w, double h) =>
            w >= h ? ViewportClass.Landscape : (w >= TabletMinWidthPx ? ViewportClass.TabletPortrait : ViewportClass.PhonePortrait);

        public static bool ShouldShowTouch(bool touchCapable, bool keyboardConnected, bool controllerConnected) =>
            touchCapable && !keyboardConnected && !controllerConnected;

        public static bool VerifyHudAboveCanvas(double hudTopY, double hudH, double canvasTopY) =>
            (hudTopY + hudH) <= (canvasTopY + 1e-6);

        public static PortraitLayout Solve(PortraitInput input)
        {
            if (input.ViewportW <= 0.0 || input.ViewportH <= 0.0)
            {
                return new PortraitLayout(ViewportClass.Landscape, 0, 0, 0, 0, 0, 0, 0, 0, false, false, true, false, false);
            }
            ViewportClass vc = Classify(input.ViewportW, input.ViewportH);
            bool showTouch = ShouldShowTouch(input.TouchCapable, input.KeyboardConnected, input.ControllerConnected);
            bool showTouchCmd = input.TouchCapable && vc != ViewportClass.Landscape;

            double safeT = Math.Max(0.0, input.SafeTop);
            double safeB = Math.Max(0.0, input.SafeBottom);
            double usableH = Math.Max(180.0, input.ViewportH - safeT - safeB);

            double menuH = input.MenuBarCollapsed ? 28.0 : (vc == ViewportClass.TabletPortrait ? 48.0 : 42.0);
            double hudH = vc == ViewportClass.PhonePortrait ? 46.0 : 54.0;
            double deckH = 0.0;
            if (showTouch && vc != ViewportClass.Landscape)
            {
                deckH = input.TouchDeckExpanded
                    ? (vc == ViewportClass.TabletPortrait ? 220.0 : 186.0)
                    : (vc == ViewportClass.TabletPortrait ? 148.0 : 128.0);
            }

            double remH = usableH - menuH - hudH - deckH;
            if (remH < 120.0)
            {
                deckH = Math.Max(0.0, deckH - (120.0 - remH));
                remH = usableH - menuH - hudH - deckH;
            }

            double hudTopY = safeT + menuH;
            double canvasTopY = hudTopY + hudH;
            double canvasW, canvasH;

            if (vc == ViewportClass.Landscape || input.PortraitMode == PortraitScreenMode.FullVertical)
            {
                canvasW = input.ViewportW;
                canvasH = remH;
            }
            else
            {
                double targetW = input.ViewportW - (vc == ViewportClass.TabletPortrait ? 24.0 : 12.0);
                double targetH = targetW * 0.68;
                if (targetH > remH)
                {
                    targetH = remH;
                    targetW = Math.Clamp(targetH / 0.68, 220.0, input.ViewportW);
                }
                canvasW = targetW;
                canvasH = targetH;
            }

            double deckTopY = input.ViewportH - safeB - deckH;
            bool hudValid = VerifyHudAboveCanvas(hudTopY, hudH, canvasTopY);
            bool fits = (safeT + menuH + hudH + canvasH + deckH + safeB) <= (input.ViewportH + 1e-3);

            return new PortraitLayout(vc, menuH, hudTopY, hudH, canvasTopY, canvasW, canvasH, deckTopY, deckH, showTouch, showTouchCmd, true, hudValid, fits);
        }
    }
}
