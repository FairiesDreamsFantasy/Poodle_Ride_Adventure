using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.Gemini.SmartWorld
{
    public static class SmartWorldBridge
    {
        public static IReadOnlyList<string> UniqueBiomes(IEnumerable<string> biomes)
            => biomes.Where(b => !string.IsNullOrWhiteSpace(b)).Distinct().ToList();
    }
}
