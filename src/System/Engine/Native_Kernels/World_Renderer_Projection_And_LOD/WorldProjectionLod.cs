// SPDX-License-Identifier: GPL-3.0-or-later
// WorldProjectionLod.cs — C# 12 Camera Projection, HUD-Above-Canvas Layout, and LOD

using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.Engine.Projection
{
    public enum ViewportMode
    {
        DesktopLandscape = 0,
        PhonePortraitRetro = 1,
        PhonePortraitFull = 2,
        TabletPortraitRetro = 3,
        TabletPortraitFull = 4
    }

    public enum LodTier : byte
    {
        Ultra = 0,
        High = 1,
        Medium = 2,
        Low = 3,
        Culled = 4
    }

    public readonly record struct CameraState(
        double XFt, double YFt, double ZFt,
        double YawRad, double PitchRad, double FovYRad,
        double NearFt, double FarFt,
        double ViewportWidthPx, double ViewportHeightPx);

    public readonly record struct ProjectedPoint(
        double ScreenXPx, double ScreenYPx, double DepthFt, double ScalePxPerFt, bool Visible);

    public readonly record struct ViewportLayout(
        double HudTopPx, double HudHeightPx,
        double CanvasTopPx, double CanvasLeftPx, double CanvasWidthPx, double CanvasHeightPx,
        double TouchDeckTopPx, double TouchDeckHeightPx,
        bool HudStrictlyAboveCanvas);

    public readonly record struct DrawItem(uint EntityId, double DepthFt, int LayerBias, LodTier Lod);

    public static class WorldProjectionSolver
    {
        public static ProjectedPoint Project(CameraState cam, double wx, double wy, double wz)
        {
            double dx = wx - cam.XFt;
            double dy = wy - cam.YFt;
            double dz = wz - cam.ZFt;

            double cy = Math.Cos(cam.YawRad), sy = Math.Sin(cam.YawRad);
            double rx = dx * cy - dy * sy;
            double ry = dx * sy + dy * cy;

            double cp = Math.Cos(cam.PitchRad), sp = Math.Sin(cam.PitchRad);
            double camRight = rx;
            double camForward = ry * cp - dz * sp;
            double camUp = ry * sp + dz * cp;

            if (camForward < cam.NearFt || camForward > cam.FarFt)
                return new ProjectedPoint(0, 0, camForward, 0, false);

            double focalPx = (0.5 * cam.ViewportHeightPx) / Math.Tan(0.5 * cam.FovYRad);
            double scale = focalPx / camForward;
            double sx = 0.5 * cam.ViewportWidthPx + camRight * scale;
            double syPx = 0.5 * cam.ViewportHeightPx - camUp * scale;
            bool vis = sx >= -0.25 * cam.ViewportWidthPx && sx <= 1.25 * cam.ViewportWidthPx &&
                       syPx >= -0.25 * cam.ViewportHeightPx && syPx <= 1.25 * cam.ViewportHeightPx;
            return new ProjectedPoint(sx, syPx, camForward, scale, vis);
        }

        public static LodTier ComputeLod(double distFt, double ultraMax, double highMax, double medMax, double lowMax, double pressureScale = 1.0)
        {
            double s = pressureScale > 0.1 ? pressureScale : 1.0;
            if (distFt <= ultraMax * s) return LodTier.Ultra;
            if (distFt <= highMax * s) return LodTier.High;
            if (distFt <= medMax * s) return LodTier.Medium;
            if (distFt <= lowMax * s) return LodTier.Low;
            return LodTier.Culled;
        }

        public static void SortPaintersOrder(List<DrawItem> items)
        {
            items.Sort((a, b) =>
            {
                int cmp = a.LayerBias.CompareTo(b.LayerBias);
                if (cmp != 0) return cmp;
                cmp = b.DepthFt.CompareTo(a.DepthFt);
                if (cmp != 0) return cmp;
                return a.EntityId.CompareTo(b.EntityId);
            });
        }

        public static ViewportLayout ComputeViewportLayout(
            ViewportMode mode, double screenW, double screenH, double hudHeight, bool touchDeckVisible)
        {
            double safeHud = Math.Clamp(hudHeight, 0.0, screenH * 0.35);
            double availH = screenH - safeHud;

            if (mode == ViewportMode.DesktopLandscape)
            {
                return new ViewportLayout(0, safeHud, safeHud, 0, screenW, availH, screenH, 0, true);
            }
            if (mode is ViewportMode.PhonePortraitRetro or ViewportMode.TabletPortraitRetro)
            {
                double aspect = mode == ViewportMode.TabletPortraitRetro ? 16.0 / 10.0 : 4.0 / 3.0;
                double maxH = touchDeckVisible ? availH * 0.54 : availH * 0.72;
                double h = Math.Min(screenW / aspect, maxH);
                double w = Math.Min(h * aspect, screenW);
                double deckH = touchDeckVisible ? (availH - h) : 0.0;
                return new ViewportLayout(0, safeHud, safeHud, 0.5 * (screenW - w), w, h, safeHud + h, deckH, true);
            }
            double fullDeckH = touchDeckVisible ? availH * 0.28 : 0.0;
            double fullCanvasH = availH - fullDeckH;
            return new ViewportLayout(0, safeHud, safeHud, 0, screenW, fullCanvasH, safeHud + fullCanvasH, fullDeckH, true);
        }

        public static double ComputePixelRatioBudget(double deviceDpr, double canvasW, double canvasH, double maxMegapixels = 1.6)
        {
            double dpr = deviceDpr > 0.25 ? deviceDpr : 1.0;
            double maxDpr = Math.Sqrt((maxMegapixels * 1e6) / Math.Max(1.0, canvasW * canvasH));
            return Math.Clamp(Math.Min(dpr, maxDpr), 0.75, 2.0);
        }
    }
}
