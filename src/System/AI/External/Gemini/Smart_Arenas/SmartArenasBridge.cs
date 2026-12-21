// SPDX-License-Identifier: GPL-3.0-or-later
using System;
using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.Gemini.SmartArenas
{
    public sealed record SectorDescriptor(int Index, string Name, int WidthFeet, int LengthFeet, string MovementMode);

    public static class SmartArenasBridge
    {
        public static IReadOnlyList<SectorDescriptor> ValidateChain(IEnumerable<SectorDescriptor> sectors)
        {
            return sectors
                .Where(s => s.WidthFeet >= 80 && s.LengthFeet >= 80)
                .OrderBy(s => s.Index)
                .ToList();
        }
    }
}
