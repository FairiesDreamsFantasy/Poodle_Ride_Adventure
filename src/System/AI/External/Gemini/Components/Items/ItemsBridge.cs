// SPDX-License-Identifier: GPL-3.0-or-later
using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.Gemini.Components.Items
{
    public sealed record ItemSlot(string Id, bool Collected, int Points);

    public static class ItemsBridge
    {
        public static IReadOnlyList<ItemSlot> RemainingHighValue(IEnumerable<ItemSlot> items)
            => items.Where(i => !i.Collected).OrderByDescending(i => i.Points).Take(32).ToList();
    }
}
