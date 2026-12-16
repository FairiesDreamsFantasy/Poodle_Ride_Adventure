using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.Gemini.Components
{
    public static class ComponentsRootBridge
    {
        public static IReadOnlyList<string> ActiveSubmodules(IEnumerable<string> names)
            => names.Where(n => !string.IsNullOrWhiteSpace(n)).Distinct().ToList();
    }
}
