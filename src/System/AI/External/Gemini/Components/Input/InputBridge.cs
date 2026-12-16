using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.Gemini.Components.Input
{
    public static class InputBridge
    {
        public static IReadOnlyList<string> FilterNonEmptyCommands(IEnumerable<string> keys)
            => keys.Where(k => !string.IsNullOrWhiteSpace(k)).Take(16).ToList();
    }
}
