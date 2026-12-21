// SPDX-License-Identifier: GPL-3.0-or-later
using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.Gemini.Components.Visuals
{
    public sealed record RenderLayer(string Name, bool Visible, int ZOrder);

    public static class VisualsBridge
    {
        public static IReadOnlyList<RenderLayer> SortVisibleLayers(IEnumerable<RenderLayer> layers)
            => layers.Where(l => l.Visible).OrderBy(l => l.ZOrder).Take(24).ToList();
    }
}
