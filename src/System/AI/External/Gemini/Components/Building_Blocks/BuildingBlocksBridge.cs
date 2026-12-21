// SPDX-License-Identifier: GPL-3.0-or-later
using System;
using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.Gemini.BuildingBlocks
{
    public readonly struct BlockSpec
    {
        public string ArchetypeId { get; }
        public int WidthFeet { get; }
        public int LengthFeet { get; }

        public BlockSpec(string archetypeId, int widthFeet, int lengthFeet)
        {
            ArchetypeId = archetypeId;
            WidthFeet = widthFeet;
            LengthFeet = lengthFeet;
        }
    }

    public static class BuildingBlocksBridge
    {
        public static IReadOnlyList<BlockSpec> FilterByMinimumSpan(IEnumerable<BlockSpec> blocks, int minFeet)
        {
            return blocks.Where(b => b.WidthFeet >= minFeet && b.LengthFeet >= minFeet).ToList();
        }
    }
}
