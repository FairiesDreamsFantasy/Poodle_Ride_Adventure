// SPDX-License-Identifier: GPL-3.0-or-later
using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.System.AI.ArenaTopology
{
    public enum ArenaTopologyMode : byte
    {
        Path = 0,
        Exploratory = 1,
        DualHybrid = 2,
        TunnelPath = 3,
        BridgeConnector = 4,
        TerracedSanctuary = 5
    }

    public readonly record struct Rect2D(double X, double Y, double W, double H);
    public struct Point2D { public double X; public double Y; public Point2D(double x, double y) { X = x; Y = y; } }
    public readonly record struct BspPlan(Rect2D[] Rooms, double TotalRoomAreaFt2, double CoverageRatio);
    public readonly record struct TopologyAudit(bool Valid, bool PathWidthOk, bool BridgeSpanOk, bool ArchClearanceOk, double BridgeLengthFt);

    public static class ArenaBspVoronoiKernel
    {
        public const int MaxRooms = 32;
        public const int MaxSeeds = 24;
        public const double MinPathWidthFt = 12.0;
        public const double MinArchClearanceFt = 14.0;

        private static readonly string[] BlockedCountries =
        {
            "iran", "russia", "russian federation", "north korea", "dprk", "saudi arabia"
        };

        public static ulong XorShift64(ref ulong state)
        {
            ulong x = state != 0ul ? state : 0x2545F4914F6CDD1Dul;
            x ^= x >> 12;
            x ^= x << 25;
            x ^= x >> 27;
            state = x;
            return unchecked(x * 2685821657736338717ul);
        }

        private static double RandUnit(ref ulong rng) => (XorShift64(ref rng) >> 11) / 9007199254740992.0;

        private static void SplitRecursive(Rect2D rect, double minRoom, int depth, ref ulong rng, List<Rect2D> rooms)
        {
            if (rooms.Count >= MaxRooms) return;
            bool canX = rect.W >= minRoom * 2.2;
            bool canY = rect.H >= minRoom * 2.2;
            if (depth <= 0 || (!canX && !canY) || rooms.Count + 1 >= MaxRooms)
            {
                double pad = minRoom * 0.08;
                double rw = rect.W - pad * 2.0;
                double rh = rect.H - pad * 2.0;
                if (rw > 2.0 && rh > 2.0) rooms.Add(new Rect2D(rect.X + pad, rect.Y + pad, rw, rh));
                return;
            }
            bool splitV = (canX && canY)
                ? (rect.W > rect.H * 1.15 || (rect.H <= rect.W * 1.15 && RandUnit(ref rng) < 0.5))
                : canX;
            double frac = 0.35 + RandUnit(ref rng) * 0.30;
            if (splitV)
            {
                double cut = Math.Clamp(rect.W * frac, minRoom, rect.W - minRoom);
                SplitRecursive(new Rect2D(rect.X, rect.Y, cut, rect.H), minRoom, depth - 1, ref rng, rooms);
                SplitRecursive(new Rect2D(rect.X + cut, rect.Y, rect.W - cut, rect.H), minRoom, depth - 1, ref rng, rooms);
            }
            else
            {
                double cut = Math.Clamp(rect.H * frac, minRoom, rect.H - minRoom);
                SplitRecursive(new Rect2D(rect.X, rect.Y, rect.W, cut), minRoom, depth - 1, ref rng, rooms);
                SplitRecursive(new Rect2D(rect.X, rect.Y + cut, rect.W, rect.H - cut), minRoom, depth - 1, ref rng, rooms);
            }
        }

        public static BspPlan GenerateBsp(double arenaW, double arenaH, double minRoom, int maxDepth, ulong seed)
        {
            if (!double.IsFinite(arenaW) || !double.IsFinite(arenaH) || arenaW <= 0 || arenaH <= 0)
                return new BspPlan(Array.Empty<Rect2D>(), 0, 0);
            double mr = double.IsFinite(minRoom) && minRoom >= 8.0 ? minRoom : 24.0;
            ulong rng = seed != 0ul ? seed : 0x517CC1B727220A95ul;
            var rooms = new List<Rect2D>(MaxRooms);
            SplitRecursive(new Rect2D(0, 0, arenaW, arenaH), mr, Math.Clamp(maxDepth, 0, 5), ref rng, rooms);
            double area = 0.0;
            foreach (var r in rooms) area += r.W * r.H;
            return new BspPlan(rooms.ToArray(), area, area / (arenaW * arenaH));
        }

        public static int LloydVoronoi(Point2D[] seeds, double arenaW, double arenaH, int gridRes, int iterations)
        {
            if (seeds is null || seeds.Length == 0 || seeds.Length > MaxSeeds || arenaW <= 0 || arenaH <= 0) return 0;
            int res = Math.Clamp(gridRes, 8, 48);
            int iters = Math.Clamp(iterations, 0, 16);
            var sx = new double[seeds.Length];
            var sy = new double[seeds.Length];
            var cnt = new int[seeds.Length];

            for (int it = 0; it < iters; it++)
            {
                Array.Clear(sx);
                Array.Clear(sy);
                Array.Clear(cnt);
                for (int gy = 0; gy < res; gy++)
                {
                    double py = (gy + 0.5) * arenaH / res;
                    for (int gx = 0; gx < res; gx++)
                    {
                        double px = (gx + 0.5) * arenaW / res;
                        int best = 0;
                        double bestD2 = double.MaxValue;
                        for (int s = 0; s < seeds.Length; s++)
                        {
                            double dx = px - seeds[s].X;
                            double dy = py - seeds[s].Y;
                            double d2 = dx * dx + dy * dy;
                            if (d2 < bestD2) { bestD2 = d2; best = s; }
                        }
                        sx[best] += px;
                        sy[best] += py;
                        cnt[best]++;
                    }
                }
                for (int s = 0; s < seeds.Length; s++)
                {
                    if (cnt[s] > 0) seeds[s] = new Point2D(sx[s] / cnt[s], sy[s] / cnt[s]);
                }
            }
            return iters;
        }

        public static TopologyAudit AuditTopology(
            ArenaTopologyMode mode,
            double corridorWidthFt,
            double ceilingHeightFt,
            double riverStartY,
            double riverEndY,
            double bridgeStartY,
            double bridgeEndY
        )
        {
            bool widthOk = double.IsFinite(corridorWidthFt) && corridorWidthFt >= MinPathWidthFt;
            bool archOk = mode != ArenaTopologyMode.TunnelPath || (double.IsFinite(ceilingHeightFt) && ceilingHeightFt >= MinArchClearanceFt);
            bool bridgeOk = true;
            double bridgeLen = 0.0;
            if (mode is ArenaTopologyMode.BridgeConnector or ArenaTopologyMode.DualHybrid)
            {
                if (double.IsFinite(riverStartY) && double.IsFinite(riverEndY) && riverEndY > riverStartY
                    && double.IsFinite(bridgeStartY) && double.IsFinite(bridgeEndY))
                {
                    bridgeLen = bridgeEndY - bridgeStartY;
                    bridgeOk = bridgeStartY <= riverStartY && bridgeEndY >= riverEndY && bridgeLen > 0.0;
                }
                else bridgeOk = false;
            }
            return new TopologyAudit(widthOk && archOk && bridgeOk, widthOk, bridgeOk, archOk, bridgeLen);
        }

        public static bool InspirationCountryAllowed(string? countryName)
        {
            if (string.IsNullOrWhiteSpace(countryName)) return false;
            foreach (string blocked in BlockedCountries)
            {
                if (countryName.Contains(blocked, StringComparison.OrdinalIgnoreCase)) return false;
            }
            return true;
        }
    }
}
