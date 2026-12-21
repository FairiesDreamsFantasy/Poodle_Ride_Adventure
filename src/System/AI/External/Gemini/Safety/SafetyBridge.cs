// SPDX-License-Identifier: GPL-3.0-or-later
using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.Gemini.Safety
{
    public static class SafetyBridge
    {
        public static IReadOnlyList<string> FilterAllowedTokens(IEnumerable<string> tokens, ISet<string> whitelist)
            => tokens.Where(whitelist.Contains).Take(32).ToList();
    }
}
