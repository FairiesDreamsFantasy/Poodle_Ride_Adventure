using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.Gemini.World
{
    public static class WorldBridge
    {
        public static IReadOnlyList<int> BuildLevelSequence(int startLevel, int count)
            => Enumerable.Range(startLevel < 1 ? 1 : startLevel, count < 1 ? 1 : count).ToList();
    }
}
