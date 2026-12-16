using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.Gemini.Components.Arenas
{
    public static class ArenasComponentBridge
    {
        public static IReadOnlyList<string> SelectNamedSectors(IEnumerable<string> names)
            => names.Where(n => !string.IsNullOrWhiteSpace(n)).Take(32).ToList();
    }
}
