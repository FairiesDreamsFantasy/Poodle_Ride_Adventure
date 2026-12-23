// SPDX-License-Identifier: GPL-3.0-or-later
namespace PoodleRideAdventure.Characters.Poodles.BabylonianIsolation
{
    public enum BabylonianSubject { None = 0, OlgaOlivia = 1, Chloe = 2 }

    public sealed class BabylonianSandbox
    {
        public const bool UsesStep16 = false;
        public const bool UsesGallop123 = false;
        public const bool UsesElegantBark = false;
        public const bool UsesCraftedJump = false;
        public const bool WarmAndDryNose = false;

        private uint _rng;

        public BabylonianSandbox(uint seed = 0x517CC1B7u) => _rng = seed == 0u ? 0x517CC1B7u : seed;

        private uint NextU32()
        {
            uint x = _rng == 0u ? 0x9E3779B9u : _rng;
            x ^= x << 13;
            x ^= x >> 17;
            x ^= x << 5;
            _rng = x;
            return x;
        }

        private static double Bipolar(uint raw) => ((raw & 0x00FFFFFFu) / (double)0x00FFFFFFu) * 2.0 - 1.0;

        public (double Dx, double Dy, double NoisePetting, double ChaoticBarkHz, bool Quarantined) StepChaotic()
        {
            uint r1 = NextU32(), r2 = NextU32(), r3 = NextU32();
            return (
                2.4 * Bipolar(r1),
                3.1 * Bipolar(r2),
                0.38 * Bipolar(r3),
                380.0 + 190.0 * (0.5 * (Bipolar(r1 ^ r3) + 1.0)),
                !UsesStep16 && !UsesGallop123 && !UsesElegantBark && !UsesCraftedJump && !WarmAndDryNose);
        }
    }
}
