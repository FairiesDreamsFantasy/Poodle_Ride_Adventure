// SPDX-License-Identifier: GPL-3.0-or-later
using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.Gemini.SmartLevels
{
    public static class SmartLevelsBridge
    {
        public static IReadOnlyList<double> SelectValidCheckpoints(IEnumerable<double> yPositionsFeet)
            => yPositionsFeet.Where(y => y >= 24.0).OrderBy(y => y).Take(64).ToList();
    }
}
