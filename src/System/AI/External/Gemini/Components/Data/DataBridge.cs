// SPDX-License-Identifier: GPL-3.0-or-later
using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.Gemini.Components.Data
{
    public static class DataBridge
    {
        public static IReadOnlyList<string> CollectDirtyKeys(IEnumerable<KeyValuePair<string, bool>> state)
            => state.Where(kv => kv.Value).Select(kv => kv.Key).Take(64).ToList();
    }
}
