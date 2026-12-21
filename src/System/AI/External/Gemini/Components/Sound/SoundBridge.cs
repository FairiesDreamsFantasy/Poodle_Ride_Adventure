// SPDX-License-Identifier: GPL-3.0-or-later
using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.Gemini.Components.Sound
{
    public sealed record AcousticEmitter(string Id, double Gain, double DelayMs);

    public static class SoundBridge
    {
        public static IReadOnlyList<AcousticEmitter> ActiveAudible(IEnumerable<AcousticEmitter> emitters)
            => emitters.Where(e => e.Gain > 0.005).Take(8).ToList();
    }
}
