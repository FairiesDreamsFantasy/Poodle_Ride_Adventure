using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.Gemini.Components.Characters
{
    public static class CharactersBridge
    {
        public static IReadOnlyList<string> FilterActiveActors(IEnumerable<string> actors)
            => actors.Where(a => !string.IsNullOrWhiteSpace(a)).Take(12).ToList();
    }
}
