// SPDX-License-Identifier: GPL-3.0-or-later
using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.Gemini.Defaults
{
    public static class DefaultsBridge
    {
        public static IReadOnlyList<string> FilterGeminiAliases(IEnumerable<string> aliases)
            => aliases.Where(a => a.StartsWith("gemini-")).Take(4).ToList();
    }
}
