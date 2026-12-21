// SPDX-License-Identifier: GPL-3.0-or-later
using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.Gemini.General
{
    public static class GeneralBridge
    {
        public static IReadOnlyList<KeyValuePair<string, string>> NonEmptyHeaders(
            IEnumerable<KeyValuePair<string, string>> headers)
            => headers.Where(kv => !string.IsNullOrEmpty(kv.Key) && !string.IsNullOrEmpty(kv.Value)).ToList();
    }
}
