// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.Characters.Poodles.UI
{
    public enum ViewportDevice { DesktopLandscape = 0, MobilePhonePortrait = 1, TabletPortrait = 2 }
    public enum PortraitScreenMode { RetroUpper = 0, VerticalFull = 1 }

    public readonly record struct ViewportRequest(
        ViewportDevice Device,
        PortraitScreenMode ScreenMode,
        double ViewportWPx,
        double ViewportHPx,
        bool MenuBarCollapsed,
        bool TouchDeckExpanded,
        bool KeyboardConnected,
        bool ControllerConnected
    );

    public readonly record struct PortraitLayout(
        double MenuBarHPx,
        double HudTopPx,
        double HudBottomPx,
        double CanvasTopPx,
        double CanvasHeightPx,
        double TouchDeckTopPx,
        double TouchDeckHeightPx,
        bool TouchDeckVisible,
        bool HudAboveCanvasValid,
        bool ZeroScrollValid
    );

    public static class HudPortraitBridgeKernel
    {
        public static PortraitLayout ComputeLayout(in ViewportRequest r)
        {
            double w = Math.Max(320.0, r.ViewportWPx);
            double h = Math.Max(480.0, r.ViewportHPx);
            bool mobile = r.Device is ViewportDevice.MobilePhonePortrait or ViewportDevice.TabletPortrait;
            double menuH = r.MenuBarCollapsed ? 28.0 : (r.Device == ViewportDevice.TabletPortrait ? 52.0 : 44.0);
            double hudH = r.Device == ViewportDevice.TabletPortrait ? 68.0 : 58.0;
            bool touchVis = mobile && !(r.KeyboardConnected || r.ControllerConnected);
            double deckH = touchVis
                ? (r.TouchDeckExpanded ? Math.Min(h * 0.34, r.Device == ViewportDevice.TabletPortrait ? 290.0 : 230.0) : 132.0)
                : 0.0;
            double hudTop = menuH;
            double hudBottom = hudTop + hudH;
            double canvasTop = hudBottom;
            double avail = Math.Max(160.0, h - canvasTop - deckH);
            double canvasH = (mobile && r.ScreenMode == PortraitScreenMode.RetroUpper)
                ? Math.Min(avail, Math.Max(180.0, w * 0.68))
                : avail;
            double deckTop = canvasTop + avail;
            return new(menuH, hudTop, hudBottom, canvasTop, canvasH, deckTop, deckH, touchVis,
                hudBottom <= canvasTop + 1e-9, deckTop + deckH <= h + 1e-9);
        }
    }
}
