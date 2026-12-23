// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Camera Spring & O(1) Tiled Culling Bridge (C# 12)

using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.System.Visuals.Camera
{
    public readonly struct WorldAabb
    {
        public double MinX { get; init; }
        public double MinY { get; init; }
        public double MaxX { get; init; }
        public double MaxY { get; init; }

        public bool Intersects(in WorldAabb other) =>
            MinX <= other.MaxX && MaxX >= other.MinX &&
            MinY <= other.MaxY && MaxY >= other.MinY;

        public bool IntersectsCircle(double cx, double cy, double radius)
        {
            double r = Math.Max(0.0, radius);
            double px = Math.Clamp(cx, MinX, MaxX);
            double py = Math.Clamp(cy, MinY, MaxY);
            double dx = cx - px;
            double dy = cy - py;
            return (dx * dx + dy * dy) <= (r * r);
        }
    }

    public readonly struct TileWindow
    {
        public int MinTileX { get; init; }
        public int MaxTileX { get; init; }
        public int MinTileY { get; init; }
        public int MaxTileY { get; init; }
        public uint VisibleTileCount { get; init; }
    }

    public sealed class CameraTiledCullingBridge
    {
        public const double ArchTileSizeFt = 16.0;
        public const double DefaultOmega = 8.5;

        private double _posX;
        private double _posY;
        private double _velX;
        private double _velY;
        private double _zoom;
        private double _omega = DefaultOmega;

        public CameraTiledCullingBridge(double startX, double startY, double zoomPxPerFt = 18.0)
        {
            _posX = startX;
            _posY = startY;
            _zoom = Math.Max(1.0, zoomPxPerFt);
        }

        public double X => _posX;
        public double Y => _posY;
        public double Zoom => _zoom;

        public void SetOmega(double omegaRadS) => _omega = Math.Clamp(omegaRadS, 0.5, 40.0);
        public void SetZoom(double zoomPxPerFt) => _zoom = Math.Clamp(zoomPxPerFt, 1.0, 128.0);

        public void Step(double targetX, double targetY, double dtSec)
        {
            double dt = Math.Clamp(dtSec, 0.0, 0.25);
            StepAxis(ref _posX, ref _velX, targetX, _omega, dt);
            StepAxis(ref _posY, ref _velY, targetY, _omega, dt);
        }

        public WorldAabb GetViewBounds(double viewportWPx, double viewportHPx, double padFt)
        {
            double pad = Math.Max(0.0, padFt);
            double halfW = (viewportWPx * 0.5) / _zoom + pad;
            double halfH = (viewportHPx * 0.5) / _zoom + pad;
            return new WorldAabb
            {
                MinX = _posX - halfW,
                MinY = _posY - halfH,
                MaxX = _posX + halfW,
                MaxY = _posY + halfH
            };
        }

        public static TileWindow ComputeTileWindow(
            in WorldAabb view,
            double tileSizeFt,
            int worldMinX,
            int worldMaxX,
            int worldMinY,
            int worldMaxY)
        {
            double tile = Math.Max(0.5, tileSizeFt);
            int tx0 = Math.Max(worldMinX, (int)Math.Floor(view.MinX / tile));
            int tx1 = Math.Min(worldMaxX, (int)Math.Floor(view.MaxX / tile));
            int ty0 = Math.Max(worldMinY, (int)Math.Floor(view.MinY / tile));
            int ty1 = Math.Min(worldMaxY, (int)Math.Floor(view.MaxY / tile));

            uint count = 0;
            if (tx1 >= tx0 && ty1 >= ty0)
            {
                ulong nx = (ulong)((long)tx1 - tx0 + 1);
                ulong ny = (ulong)((long)ty1 - ty0 + 1);
                count = (uint)Math.Min(nx * ny, uint.MaxValue);
            }
            return new TileWindow
            {
                MinTileX = tx0,
                MaxTileX = tx1,
                MinTileY = ty0,
                MaxTileY = ty1,
                VisibleTileCount = count
            };
        }

        public static double PortraitZoom(double baseZoom, double vpW, double vpH, bool retroUpper)
        {
            double minDim = Math.Min(Math.Max(64.0, vpW), Math.Max(64.0, vpH));
            double factor = retroUpper ? 0.92 : 1.05;
            return Math.Clamp(Math.Max(1.0, baseZoom) * (minDim / 720.0) * factor, 6.0, 48.0);
        }

        public static List<int> CullBatch(in WorldAabb view, IReadOnlyList<WorldAabb> items)
        {
            var visible = new List<int>();
            for (int i = 0; i < items.Count; i++)
            {
                var item = items[i];
                if (view.Intersects(in item)) visible.Add(i);
            }
            return visible;
        }

        private static void StepAxis(ref double pos, ref double vel, double target, double omega, double dt)
        {
            double x0 = pos - target;
            double v0 = vel;
            double decay = Math.Exp(-omega * dt);
            double c1 = x0;
            double c2 = v0 + omega * x0;
            pos = target + (c1 + c2 * dt) * decay;
            vel = (c2 - omega * (c1 + c2 * dt)) * decay;
        }
    }
}
