using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.Gemini.Arena
{
    public static class ArenaBridge
    {
        public static IReadOnlyList<string> SelectNamedThemes(IEnumerable<string> themes, int maxCount)
            => themes.Where(t => !string.IsNullOrWhiteSpace(t)).Take(maxCount).ToList();
    }
}
