// SPDX-License-Identifier: GPL-3.0-or-later
using System;
using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.Gemini.ComputerScience
{
    public readonly struct SectorMetricRecord
    {
        public string Id { get; }
        public double WidthFeet { get; }
        public double LengthFeet { get; }
        public bool Walkable { get; }

        public SectorMetricRecord(string id, double widthFeet, double lengthFeet, bool walkable)
        {
            Id = id;
            WidthFeet = widthFeet;
            LengthFeet = lengthFeet;
            Walkable = walkable;
        }
    }

    public static class LinqSectorPipeline
    {
        public static IReadOnlyList<(string Id, double AreaSqFt)> FilterAndRankWalkable(
            IEnumerable<SectorMetricRecord> sectors,
            int maxCount)
        {
            return sectors
                .Where(s => s.Walkable && s.WidthFeet >= 15.0 && s.LengthFeet >= 80.0)
                .Select(s => (s.Id, AreaSqFt: s.WidthFeet * s.LengthFeet))
                .OrderByDescending(item => item.AreaSqFt)
                .Take(Math.Max(1, maxCount))
                .ToList();
        }
    }
}
