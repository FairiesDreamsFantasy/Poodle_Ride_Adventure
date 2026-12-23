#nullable enable
// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRideAdventure.Characters.Riders.Guard
{
    public enum ResolvedRiderKey
    {
        Unknown = -1,
        FairyRider = 0,
        Mary = 1,
        Edward = 2,
        GeorgeBlake = 3,
        AngelaBlake = 4,
        SeanWhite = 5,
        ShannonWhite = 6,
        Femmy = 7,
        PhilipUncategorized = 8,
        PriscillaQuarantined = 99
    }

    public readonly record struct RiderGuardVerdict(
        ResolvedRiderKey Key,
        ulong Fnv1aHash,
        bool IsSelectable,
        bool IsBabylonFree,
        bool IsUncategorizedPreserved,
        bool IsBabylonianQuarantined,
        bool AllowPrimaryPov,
        bool AllowPrimaryMount
    );

    public static class ZeroFallbackRiderGuard
    {
        public static ulong ComputeFnv1aLower(string? input)
        {
            ulong h = 14695981039346656037UL;
            if (string.IsNullOrEmpty(input)) return h;
            foreach (char c in input)
            {
                char lc = (c >= 'A' && c <= 'Z') ? (char)(c - 'A' + 'a') : c;
                h ^= (byte)lc;
                h *= 1099511628211UL;
            }
            return h;
        }

        public static RiderGuardVerdict Disambiguate(string? nameOrId)
        {
            ulong hash = ComputeFnv1aLower(nameOrId);
            if (string.IsNullOrWhiteSpace(nameOrId))
            {
                return new RiderGuardVerdict(ResolvedRiderKey.Unknown, hash, false, false, false, false, false, false);
            }

            string norm = nameOrId.Trim().ToLowerInvariant();
            ResolvedRiderKey key = norm switch
            {
                "fairy-rider" or "fairy_rider" or "fairy rider" => ResolvedRiderKey.FairyRider,
                "mary" => ResolvedRiderKey.Mary,
                "edward" => ResolvedRiderKey.Edward,
                "george" or "george_blake" or "george blake" => ResolvedRiderKey.GeorgeBlake,
                "angela" or "angela_blake" or "angela blake" => ResolvedRiderKey.AngelaBlake,
                "sean" or "sean_white" or "sean white" => ResolvedRiderKey.SeanWhite,
                "shannon" or "shannon_white" or "shannon white" => ResolvedRiderKey.ShannonWhite,
                "femmy" => ResolvedRiderKey.Femmy,
                "philip" => ResolvedRiderKey.PhilipUncategorized,
                "priscilla" => ResolvedRiderKey.PriscillaQuarantined,
                _ => ResolvedRiderKey.Unknown
            };

            if (key == ResolvedRiderKey.PhilipUncategorized)
            {
                return new RiderGuardVerdict(key, hash, true, false, true, false, true, true);
            }
            if (key == ResolvedRiderKey.PriscillaQuarantined)
            {
                return new RiderGuardVerdict(key, hash, false, false, false, true, false, false);
            }
            if (key >= ResolvedRiderKey.FairyRider && key <= ResolvedRiderKey.Femmy)
            {
                return new RiderGuardVerdict(key, hash, true, true, false, false, true, true);
            }
            return new RiderGuardVerdict(ResolvedRiderKey.Unknown, hash, false, false, false, false, false, false);
        }

        public static bool VerifyIsolation(RiderGuardVerdict verdict)
        {
            return verdict.Key switch
            {
                ResolvedRiderKey.PriscillaQuarantined =>
                    verdict.IsBabylonianQuarantined && !verdict.IsBabylonFree && !verdict.AllowPrimaryPov && !verdict.AllowPrimaryMount,
                ResolvedRiderKey.PhilipUncategorized =>
                    verdict.IsUncategorizedPreserved && !verdict.IsBabylonFree && !verdict.IsBabylonianQuarantined,
                >= ResolvedRiderKey.FairyRider and <= ResolvedRiderKey.Femmy =>
                    verdict.IsBabylonFree && !verdict.IsBabylonianQuarantined,
                _ => verdict.Key == ResolvedRiderKey.Unknown && !verdict.IsSelectable
            };
        }
    }
}
