// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Collision, CCD & 16-ft Spatial Hash Kernel (C# 12)

using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.System.Engine.NativeKernels.CollisionAndSpatialHash
{
    public readonly record struct Vec2(double X, double Y);
    public readonly record struct Aabb(double MinX, double MinY, double MaxX, double MaxY, uint Id = 0, uint Flags = 0);
    public readonly record struct Obb(double Cx, double Cy, double HalfW, double HalfH, double AngleRad);
    public readonly record struct Contact(bool Hit, double Penetration, double Nx, double Ny, double MtvX, double MtvY, double Toi);
    public readonly record struct TeaRoomAudit(bool EastDoorValid, bool SouthDoorValid, bool Y200PathClear, int BlockingObstacleId);

    public static class CollisionSolver
    {
        public const double TearoomDoorMinFt = 30.0;
        public const double TearoomDoorMaxFt = 40.0;
        public const double TearoomCorridorYFt = 200.0;

        public static Contact CircleVsAabb(double cx, double cy, double radius, Aabb box)
        {
            if (radius <= 0.0 || !double.IsFinite(cx) || !double.IsFinite(cy))
                return new Contact(false, 0, 0, 0, 0, 0, 1.0);
            double closestX = Math.Clamp(cx, box.MinX, box.MaxX);
            double closestY = Math.Clamp(cy, box.MinY, box.MaxY);
            double dx = cx - closestX, dy = cy - closestY;
            double distSq = dx * dx + dy * dy;
            if (distSq >= radius * radius) return new Contact(false, 0, 0, 0, 0, 0, 1.0);

            double nx, ny, pen;
            if (distSq > 1e-12)
            {
                double dist = Math.Sqrt(distSq);
                nx = dx / dist; ny = dy / dist; pen = radius - dist;
            }
            else
            {
                double dL = Math.Abs(cx - box.MinX), dR = Math.Abs(box.MaxX - cx);
                double dB = Math.Abs(cy - box.MinY), dT = Math.Abs(box.MaxY - cy);
                double minD = dL; nx = -1; ny = 0;
                if (dR < minD) { minD = dR; nx = 1; ny = 0; }
                if (dB < minD) { minD = dB; nx = 0; ny = -1; }
                if (dT < minD) { minD = dT; nx = 0; ny = 1; }
                pen = radius + minD;
            }
            return new Contact(true, pen, nx, ny, nx * pen, ny * pen, 0.0);
        }

        public static Contact CircleVsObb(double cx, double cy, double radius, Obb obb)
        {
            double c = Math.Cos(-obb.AngleRad), s = Math.Sin(-obb.AngleRad);
            double rx = cx - obb.Cx, ry = cy - obb.Cy;
            var lc = CircleVsAabb(rx * c - ry * s, rx * s + ry * c, radius,
                new Aabb(-obb.HalfW, -obb.HalfH, obb.HalfW, obb.HalfH));
            if (!lc.Hit) return lc;
            double wc = Math.Cos(obb.AngleRad), ws = Math.Sin(obb.AngleRad);
            double nx = lc.Nx * wc - lc.Ny * ws, ny = lc.Nx * ws + lc.Ny * wc;
            return new Contact(true, lc.Penetration, nx, ny, nx * lc.Penetration, ny * lc.Penetration, 0.0);
        }

        public static TeaRoomAudit AuditTeaRoomClearance(IReadOnlyList<Aabb> tables, double eastDoorFt, double southDoorFt, double riderRadiusFt = 2.5)
        {
            bool eastOk = eastDoorFt >= TearoomDoorMinFt && eastDoorFt <= TearoomDoorMaxFt;
            bool southOk = southDoorFt >= TearoomDoorMinFt && southDoorFt <= TearoomDoorMaxFt;
            double band = Math.Max(0.5, riderRadiusFt);
            double minY = TearoomCorridorYFt - band, maxY = TearoomCorridorYFt + band;
            foreach (var t in tables)
                if (t.MaxY > minY && t.MinY < maxY)
                    return new TeaRoomAudit(eastOk, southOk, false, (int)t.Id);
            return new TeaRoomAudit(eastOk, southOk, true, -1);
        }
    }

    public sealed class SpatialHashGrid
    {
        private readonly double _cellSize;
        private readonly List<Aabb> _obstacles = new();
        private readonly Dictionary<long, List<int>> _cells = new();

        public SpatialHashGrid(double cellSizeFt = 16.0) => _cellSize = cellSizeFt >= 2.0 ? cellSizeFt : 16.0;

        private static long Key(int gx, int gy) => ((long)gx << 32) | (uint)gy;

        public int Insert(Aabb box)
        {
            int idx = _obstacles.Count;
            _obstacles.Add(box);
            int x0 = (int)Math.Floor(box.MinX / _cellSize), y0 = (int)Math.Floor(box.MinY / _cellSize);
            int x1 = (int)Math.Floor(box.MaxX / _cellSize), y1 = (int)Math.Floor(box.MaxY / _cellSize);
            for (int gy = y0; gy <= y1; gy++)
                for (int gx = x0; gx <= x1; gx++)
                {
                    long k = Key(gx, gy);
                    if (!_cells.TryGetValue(k, out var list)) _cells[k] = list = new List<int>();
                    list.Add(idx);
                }
            return idx;
        }

        public List<int> Query(double minX, double minY, double maxX, double maxY)
        {
            var seen = new HashSet<int>();
            var result = new List<int>();
            int x0 = (int)Math.Floor(minX / _cellSize), y0 = (int)Math.Floor(minY / _cellSize);
            int x1 = (int)Math.Floor(maxX / _cellSize), y1 = (int)Math.Floor(maxY / _cellSize);
            for (int gy = y0; gy <= y1; gy++)
                for (int gx = x0; gx <= x1; gx++)
                    if (_cells.TryGetValue(Key(gx, gy), out var list))
                        foreach (int idx in list)
                            if (seen.Add(idx))
                            {
                                var o = _obstacles[idx];
                                if (o.MaxX >= minX && o.MinX <= maxX && o.MaxY >= minY && o.MinY <= maxY)
                                    result.Add(idx);
                            }
            return result;
        }

        public Vec2 ResolveWallSlide(double startX, double startY, double dx, double dy, double radius, int maxIters = 4)
        {
            double px = startX + dx, py = startY + dy;
            int iters = Math.Clamp(maxIters, 1, 8);
            for (int it = 0; it < iters; it++)
            {
                bool any = false;
                foreach (int idx in Query(px - radius - 1, py - radius - 1, px + radius + 1, py + radius + 1))
                {
                    var c = CollisionSolver.CircleVsAabb(px, py, radius, _obstacles[idx]);
                    if (c.Hit) { px += c.MtvX; py += c.MtvY; any = true; }
                }
                if (!any) break;
            }
            return new Vec2(px, py);
        }
    }
}
