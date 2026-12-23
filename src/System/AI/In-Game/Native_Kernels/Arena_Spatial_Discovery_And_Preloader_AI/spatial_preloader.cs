// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Arena Spatial Discovery & Predictive Preloader AI (C# 12)

using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.System.AI.Stream
{
    public enum SectorState : byte
    {
        Unloaded = 0,
        Queued = 1,
        Resident = 2,
        Pinned = 3
    }

    public readonly record struct Aabb2D(double MinX, double MinY, double MaxX, double MaxY)
    {
        public double CenterX => 0.5 * (MinX + MaxX);
        public double CenterY => 0.5 * (MinY + MaxY);

        public double DistanceTo(double px, double py)
        {
            double dx = px < MinX ? MinX - px : (px > MaxX ? px - MaxX : 0.0);
            double dy = py < MinY ? MinY - py : (py > MaxY ? py - MaxY : 0.0);
            return Math.Sqrt((dx * dx) + (dy * dy));
        }
    }

    public readonly record struct PortalAperture(
        uint PortalId,
        uint FromSector,
        uint ToSector,
        double Ax,
        double Ay,
        double Bx,
        double By,
        bool IsOpen);

    public sealed class SectorRecord
    {
        public uint SectorId { get; init; }
        public uint LevelIndex { get; init; }
        public ulong MortonKey { get; init; }
        public Aabb2D Bounds { get; init; }
        public ulong FootprintBytes { get; init; }
        public ulong LastTouchTick { get; set; }
        public double PriorityScore { get; set; }
        public SectorState State { get; set; }
        public bool Discovered { get; set; }
        public bool VisibleNow { get; set; }
    }

    public readonly record struct ObserverPose(
        double X,
        double Y,
        double Vx,
        double Vy,
        double HeadingRad,
        double FovRad,
        double MaxViewDist,
        double LookaheadSec,
        uint CurrentLevel,
        ulong Tick);

    public sealed class StreamPlan
    {
        public List<uint> LoadIds { get; } = new();
        public List<uint> EvictIds { get; } = new();
        public ulong ProjectedBytes { get; set; }
        public uint VisibleCount { get; set; }
        public uint DiscoveredCount { get; set; }
    }

    public sealed class SpatialPreloaderEngine
    {
        public const ulong DefaultBudgetBytes = 96UL * 1024UL * 1024UL;

        private readonly List<SectorRecord> _sectors = new();
        private readonly List<PortalAperture> _portals = new();
        private readonly ulong _budgetBytes;
        private ulong _residentBytes;
        private ulong _evictionEvents;

        public SpatialPreloaderEngine(ulong budgetBytes = DefaultBudgetBytes)
        {
            _budgetBytes = budgetBytes > 0UL ? budgetBytes : DefaultBudgetBytes;
        }

        public ulong ResidentBytes => _residentBytes;
        public ulong EvictionEvents => _evictionEvents;

        private static ulong Part1By1(uint n)
        {
            ulong x = n;
            x = (x | (x << 16)) & 0x0000FFFF0000FFFFUL;
            x = (x | (x << 8))  & 0x00FF00FF00FF00FFUL;
            x = (x | (x << 4))  & 0x0F0F0F0F0F0F0F0FUL;
            x = (x | (x << 2))  & 0x3333333333333333UL;
            x = (x | (x << 1))  & 0x5555555555555555UL;
            return x;
        }

        private static uint Compact1By1(ulong x)
        {
            x &= 0x5555555555555555UL;
            x = (x | (x >> 1))  & 0x3333333333333333UL;
            x = (x | (x >> 2))  & 0x0F0F0F0F0F0F0F0FUL;
            x = (x | (x >> 4))  & 0x00FF00FF00FF00FFUL;
            x = (x | (x >> 8))  & 0x0000FFFF0000FFFFUL;
            x = (x | (x >> 16)) & 0x00000000FFFFFFFFUL;
            return (uint)x;
        }

        public static ulong MortonEncode(uint gx, uint gy) => Part1By1(gx) | (Part1By1(gy) << 1);

        public static (uint Gx, uint Gy) MortonDecode(ulong code) =>
            (Compact1By1(code), Compact1By1(code >> 1));

        public bool RegisterSector(uint sectorId, uint levelIndex, Aabb2D bounds, ulong footprintBytes, bool pinLevelZero)
        {
            if (bounds.MaxX < bounds.MinX || bounds.MaxY < bounds.MinY)
            {
                return false;
            }
            foreach (var existing in _sectors)
            {
                if (existing.SectorId == sectorId)
                {
                    return false;
                }
            }
            uint gx = bounds.CenterX >= -32768.0 ? (uint)(bounds.CenterX + 32768.0) : 0U;
            uint gy = bounds.CenterY >= -32768.0 ? (uint)(bounds.CenterY + 32768.0) : 0U;
            bool pinned = pinLevelZero && levelIndex == 0U;

            var rec = new SectorRecord
            {
                SectorId = sectorId,
                LevelIndex = levelIndex,
                MortonKey = MortonEncode(gx, gy),
                Bounds = bounds,
                FootprintBytes = footprintBytes,
                State = pinned ? SectorState.Pinned : SectorState.Unloaded
            };
            if (pinned)
            {
                _residentBytes += footprintBytes;
            }
            _sectors.Add(rec);
            return true;
        }

        public void RegisterPortal(PortalAperture portal) => _portals.Add(portal);

        public bool IsInFrustum(Aabb2D box, ObserverPose obs)
        {
            double dist = box.DistanceTo(obs.X, obs.Y);
            if (dist <= 1e-6) return true;
            if (dist > obs.MaxViewDist) return false;

            double fx = Math.Cos(obs.HeadingRad);
            double fy = Math.Sin(obs.HeadingRad);
            double cosLimit = Math.Cos(0.5 * obs.FovRad);

            ReadOnlySpan<(double X, double Y)> corners = stackalloc (double, double)[]
            {
                (box.MinX, box.MinY),
                (box.MaxX, box.MinY),
                (box.MaxX, box.MaxY),
                (box.MinX, box.MaxY)
            };

            foreach (var c in corners)
            {
                double vx = c.X - obs.X;
                double vy = c.Y - obs.Y;
                double len = Math.Sqrt((vx * vx) + (vy * vy));
                if (len <= 1e-6) return true;
                double dot = ((vx * fx) + (vy * fy)) / len;
                if (dot >= cosLimit && len <= obs.MaxViewDist * 1.25) return true;
            }

            double cx = box.CenterX - obs.X;
            double cy = box.CenterY - obs.Y;
            double clen = Math.Sqrt((cx * cx) + (cy * cy));
            return clen > 1e-6 && (((cx * fx) + (cy * fy)) / clen) >= cosLimit;
        }

        public bool IsPortalVisible(PortalAperture portal, ObserverPose obs)
        {
            if (!portal.IsOpen) return false;
            double dx = (0.5 * (portal.Ax + portal.Bx)) - obs.X;
            double dy = (0.5 * (portal.Ay + portal.By)) - obs.Y;
            double dist = Math.Sqrt((dx * dx) + (dy * dy));
            if (dist > obs.MaxViewDist) return false;
            if (dist <= 4.0) return true;
            double dot = ((dx * Math.Cos(obs.HeadingRad)) + (dy * Math.Sin(obs.HeadingRad))) / dist;
            return dot >= Math.Cos(0.55 * obs.FovRad);
        }

        public double ScoreSector(SectorRecord sec, ObserverPose obs, bool portalReachable)
        {
            if (sec.LevelIndex != obs.CurrentLevel)
            {
                return sec.State == SectorState.Pinned ? 10.0 : 0.01;
            }
            double dNow = sec.Bounds.DistanceTo(obs.X, obs.Y);
            double dFuture = sec.Bounds.DistanceTo(obs.X + (obs.Vx * obs.LookaheadSec), obs.Y + (obs.Vy * obs.LookaheadSec));
            double scale = obs.MaxViewDist > 10.0 ? obs.MaxViewDist : 100.0;
            double prox = Math.Exp(-dNow / (0.45 * scale));
            double pred = Math.Exp(-dFuture / (0.35 * scale));

            double cx = sec.Bounds.CenterX - obs.X;
            double cy = sec.Bounds.CenterY - obs.Y;
            double clen = Math.Sqrt((cx * cx) + (cy * cy));
            double heading = clen > 1e-6
                ? 0.5 + (0.5 * (((cx * Math.Cos(obs.HeadingRad)) + (cy * Math.Sin(obs.HeadingRad))) / clen))
                : 0.5;

            double portalBonus = portalReachable ? 1.35 : 1.0;
            double pinBonus = sec.State == SectorState.Pinned ? 2.0 : 1.0;
            return ((0.45 * prox) + (0.40 * pred) + (0.15 * heading)) * portalBonus * pinBonus * 100.0;
        }

        public StreamPlan Step(ObserverPose obs, int maxLoadsPerTick = 2)
        {
            var plan = new StreamPlan();
            var candidates = new List<SectorRecord>();

            foreach (var sec in _sectors)
            {
                bool portalOk = false;
                foreach (var p in _portals)
                {
                    if ((p.ToSector == sec.SectorId || p.FromSector == sec.SectorId) && IsPortalVisible(p, obs))
                    {
                        portalOk = true;
                        break;
                    }
                }

                bool vis = sec.LevelIndex == obs.CurrentLevel && (IsInFrustum(sec.Bounds, obs) || portalOk);
                sec.VisibleNow = vis;
                if (vis)
                {
                    plan.VisibleCount++;
                    sec.LastTouchTick = obs.Tick;
                    if (sec.Bounds.DistanceTo(obs.X, obs.Y) <= 24.0)
                    {
                        sec.Discovered = true;
                    }
                }
                if (sec.Discovered) plan.DiscoveredCount++;

                sec.PriorityScore = ScoreSector(sec, obs, portalOk);
                if (sec.State == SectorState.Unloaded && sec.PriorityScore >= 38.0)
                {
                    candidates.Add(sec);
                }
            }

            candidates.Sort((a, b) => b.PriorityScore.CompareTo(a.PriorityScore));
            int cap = maxLoadsPerTick > 0 ? maxLoadsPerTick : 2;

            foreach (var target in candidates)
            {
                if (plan.LoadIds.Count >= cap) break;

                while ((_residentBytes + target.FootprintBytes) > _budgetBytes)
                {
                    SectorRecord? victim = null;
                    foreach (var cand in _sectors)
                    {
                        if (cand.State != SectorState.Resident || cand.VisibleNow) continue;
                        if (victim is null ||
                            cand.LastTouchTick < victim.LastTouchTick ||
                            (cand.LastTouchTick == victim.LastTouchTick && cand.PriorityScore < victim.PriorityScore))
                        {
                            victim = cand;
                        }
                    }
                    if (victim is null) break;
                    victim.State = SectorState.Unloaded;
                    _residentBytes = _residentBytes >= victim.FootprintBytes ? _residentBytes - victim.FootprintBytes : 0UL;
                    _evictionEvents++;
                    plan.EvictIds.Add(victim.SectorId);
                }

                if ((_residentBytes + target.FootprintBytes) <= _budgetBytes)
                {
                    target.State = SectorState.Resident;
                    target.LastTouchTick = obs.Tick;
                    _residentBytes += target.FootprintBytes;
                    plan.LoadIds.Add(target.SectorId);
                }
            }

            plan.ProjectedBytes = _residentBytes;
            return plan;
        }
    }
}
