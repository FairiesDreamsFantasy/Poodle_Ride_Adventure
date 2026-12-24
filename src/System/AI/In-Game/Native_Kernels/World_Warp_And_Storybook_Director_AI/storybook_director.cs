// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — World Warp & Storybook Director AI (C# 12)

using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.System.AI.Storybook
{
    public enum WorldZone : byte
    {
        RastaManorL0 = 0,
        WandasWarpHouse = 1,
        StoryBookDecisionZone = 2,
        StoryBookCourse = 3,
        PorterManor = 4,
        SkyRampFoyer = 5,
        DynamicArena = 6
    }

    public enum PoodleId : byte
    {
        Abigay = 0,
        AnninneAmelia = 1,
        Dymond = 2,
        Abigail = 3,
        ClassicA = 4,
        ClassicAA = 5
    }

    public enum StorybookTheme : byte
    {
        White = 0,
        Cream = 1,
        Night = 2
    }

    public readonly record struct WarpEdge(uint FromNode, uint ToNode, bool Unlocked);

    public sealed class StorybookDirector
    {
        public const double SkyRampWidthFt = 19.5;
        public const uint NightStartHour = 16U;
        public const uint NightEndHour = 3U;

        public WorldZone CurrentZone { get; private set; } = WorldZone.RastaManorL0;
        public PoodleId ActivePoodle { get; private set; }
        public PoodleId? SavedPreCoursePoodle { get; private set; }
        public uint TransitionCount { get; private set; }
        private readonly bool _levelZeroVerified = true;

        public StorybookDirector(PoodleId initialPoodle = PoodleId.Abigay)
        {
            ActivePoodle = initialPoodle;
        }

        public bool VerifyLevelZeroStart() =>
            TransitionCount == 0U ? CurrentZone == WorldZone.RastaManorL0 : _levelZeroVerified;

        public static bool ValidateSkyRampWidth(double widthFt) =>
            Math.Abs(widthFt - SkyRampWidthFt) <= 1e-6;

        public void TransitionTo(WorldZone targetZone)
        {
            WorldZone prev = CurrentZone;
            if (targetZone == WorldZone.StoryBookDecisionZone)
            {
                CurrentZone = targetZone;
            }
            else if (targetZone == WorldZone.StoryBookCourse)
            {
                SavedPreCoursePoodle ??= ActivePoodle;
                ActivePoodle = PoodleId.Dymond;
                CurrentZone = targetZone;
            }
            else if (targetZone == WorldZone.WandasWarpHouse &&
                     (prev == WorldZone.StoryBookCourse || prev == WorldZone.StoryBookDecisionZone))
            {
                if (SavedPreCoursePoodle.HasValue)
                {
                    ActivePoodle = SavedPreCoursePoodle.Value;
                    SavedPreCoursePoodle = null;
                }
                CurrentZone = targetZone;
            }
            else
            {
                CurrentZone = targetZone;
            }
            TransitionCount++;
        }

        public static bool IsNightWellnessHour(uint hour24)
        {
            uint h = hour24 % 24U;
            return h >= NightStartHour || h <= NightEndHour;
        }

        public static StorybookTheme ResolveTheme(StorybookTheme preferred, uint hour24, bool respectWellnessAuto = true) =>
            (respectWellnessAuto && IsNightWellnessHour(hour24)) ? StorybookTheme.Night : preferred;
    }

    public sealed class WarpReachabilityGraph
    {
        private readonly uint _nodeCount;
        private readonly List<WarpEdge> _edges = new();

        public WarpReachabilityGraph(uint nodeCount) => _nodeCount = nodeCount;

        public bool AddEdge(uint fromNode, uint toNode, bool unlocked = true)
        {
            if (fromNode >= _nodeCount || toNode >= _nodeCount) return false;
            _edges.Add(new WarpEdge(fromNode, toNode, unlocked));
            return true;
        }

        public int ShortestHops(uint src, uint dst)
        {
            if (src >= _nodeCount || dst >= _nodeCount) return -1;
            if (src == dst) return 0;

            var dist = new int[_nodeCount];
            Array.Fill(dist, -1);
            var queue = new Queue<uint>();
            dist[src] = 0;
            queue.Enqueue(src);

            while (queue.Count > 0)
            {
                uint u = queue.Dequeue();
                foreach (var e in _edges)
                {
                    if (e.Unlocked && e.FromNode == u && dist[e.ToNode] < 0)
                    {
                        dist[e.ToNode] = dist[u] + 1;
                        if (e.ToNode == dst) return dist[e.ToNode];
                        queue.Enqueue(e.ToNode);
                    }
                }
            }
            return -1;
        }
    }
}
