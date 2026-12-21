// SPDX-License-Identifier: GPL-3.0-or-later
using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.Gemini.Paradigms
{
    public static class ParadigmsBridge
    {
        public static IReadOnlyList<string> SelectActiveModes(IEnumerable<string> modes)
            => modes.Where(m => !string.IsNullOrWhiteSpace(m)).Distinct().Take(6).ToList();
    }
}
