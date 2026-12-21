// SPDX-License-Identifier: GPL-3.0-or-later
//
// CopyleftEnforcementEngine.cs — Standalone C# (.NET 8 / Mono / Godot C# / Unity)
// Browser-Free Physical Media Forensics, OEM/Writable Disc Exemptions & Anti-Tivoization Engine

using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace Fdf.Security.CopyleftEnforcement
{
    public enum PhysicalMediumKind
    {
        Unknown,
        OpticalDisc,
        Cartridge,
        VhsTape,
        AudioCassette,
        DigitalPackage
    }

    public enum FilesystemFormat
    {
        Unknown,
        Iso9660,
        Udf,
        Cdfs,
        RockRidge,
        Joliet,
        Fat32,
        Ext4
    }

    public enum DiscMediaForm
    {
        Unknown,
        PressedRom,
        CdR,
        CdRw,
        DvdR,
        DvdPlusR,
        DvdRw,
        DvdPlusRw,
        DvdRam,
        BdR,
        BdRe,
        MDisc,
        OemOpenSourcePressing
    }

    public enum DistributionSource
    {
        Unknown,
        OfficialWeb,
        ItchIo,
        ArchiveOrg,
        GitRepo,
        LocalArchive,
        DrmFreeDiscBackup,
        OemHomebrewDisc,
        WritableOpticalDisc,
        AppImage,
        Flatpak,
        Snap,
        Dmg,
        Zip,
        CommercialStoreDrm
    }

    public sealed record PhysicalMediaContext(
        PhysicalMediumKind MediumType = PhysicalMediumKind.Unknown,
        FilesystemFormat Filesystem = FilesystemFormat.Unknown,
        DiscMediaForm DiscForm = DiscMediaForm.Unknown,
        DistributionSource Source = DistributionSource.Unknown,
        string OemDiscManufacturer = "",
        bool ProtectionSkipped = false,
        bool AuthorizedHomebrew = false,
        string AutorunTarget = "",
        IReadOnlyList<string>? DriverOrFilterNames = null,
        IReadOnlyList<string>? SectorVerificationFlags = null
    );

    public sealed record ForensicVerdict(
        bool IsCompliant,
        string PlatformType,
        string FingerprintId,
        string WatermarkTag,
        bool SoftwareDrmBlocked,
        bool OemHomebrewDiscExempt,
        bool WritableOpticalDiscExempt,
        string ConsumerReport
    );

    public static class CopyleftEnforcementEngine
    {
        private static readonly HashSet<DiscMediaForm> WritableForms = new()
        {
            DiscMediaForm.CdR, DiscMediaForm.CdRw, DiscMediaForm.DvdR, DiscMediaForm.DvdPlusR,
            DiscMediaForm.DvdRw, DiscMediaForm.DvdPlusRw, DiscMediaForm.DvdRam,
            DiscMediaForm.BdR, DiscMediaForm.BdRe, DiscMediaForm.MDisc
        };

        public static uint ComputeFnv1a32(string canonical)
        {
            uint hash = 0x811c9dc5u;
            foreach (byte b in Encoding.UTF8.GetBytes(canonical))
            {
                hash ^= b;
                hash *= 0x01000193u;
            }
            return hash;
        }

        public static bool VerifySpdxHeader(string headerText)
        {
            if (string.IsNullOrEmpty(headerText)) return false;
            string[] forbidden = { "Apache-2.0", "MIT", "BSD-", "ISC", "Unlicense", "GPL-3.0-only" };
            var lines = headerText.Split('\n').Take(24);
            foreach (var line in lines)
            {
                int idx = line.IndexOf("SPDX-License-Identifier:", StringComparison.OrdinalIgnoreCase);
                if (idx >= 0)
                {
                    string expr = line.Substring(idx + "SPDX-License-Identifier:".Length).Trim();
                    if (forbidden.Any(bad => expr.Contains(bad, StringComparison.OrdinalIgnoreCase)))
                    {
                        return false;
                    }
                    if (expr.Contains("GPL-3.0-or-later", StringComparison.OrdinalIgnoreCase) ||
                        expr.Contains("GPL-3.0+", StringComparison.OrdinalIgnoreCase))
                    {
                        return true;
                    }
                }
            }
            return false;
        }

        public static ForensicVerdict Evaluate(PhysicalMediaContext ctx)
        {
            bool writableExempt = WritableForms.Contains(ctx.DiscForm) ||
                ctx.Source == DistributionSource.WritableOpticalDisc ||
                ctx.Source == DistributionSource.DrmFreeDiscBackup;

            bool oemExempt = ctx.Source == DistributionSource.OemHomebrewDisc ||
                ctx.DiscForm == DiscMediaForm.OemOpenSourcePressing ||
                (ctx.ProtectionSkipped && !string.IsNullOrWhiteSpace(ctx.OemDiscManufacturer));

            if (ctx.AuthorizedHomebrew)
            {
                return new ForensicVerdict(
                    true, "HOMEBREW_DEVICE", "NONE", "DRM-FREE",
                    false, oemExempt, writableExempt,
                    "Authorized Homebrew / Modded Console Permitted."
                );
            }

            var drivers = ctx.DriverOrFilterNames ?? Array.Empty<string>();
            var sectorFlags = ctx.SectorVerificationFlags ?? Array.Empty<string>();

            bool HasDriver(params string[] tokens) =>
                tokens.Any(t => ctx.AutorunTarget.Contains(t, StringComparison.OrdinalIgnoreCase)) ||
                drivers.Any(d => tokens.Any(t => d.Contains(t, StringComparison.OrdinalIgnoreCase)));

            bool HasSector(string exactFlag) =>
                sectorFlags.Any(f => string.Equals(f, exactFlag, StringComparison.OrdinalIgnoreCase));

            var vectors = new HashSet<string>();
            var mechOrder = new List<string>();
            void AddMech(string code) { if (!mechOrder.Contains(code)) mechOrder.Add(code); }

            bool xcp = HasDriver("$sys$", "aries.sys", "xcp");
            bool mediamax = HasDriver("mediamax", "sbcself");
            bool rootkit = HasDriver("rootkit", "hidesys");
            if (xcp || mediamax || rootkit)
            {
                vectors.Add("SOFTWARE_ROOTKIT_DRM_SHIM");
                if (xcp) AddMech("XCP");
                if (mediamax) AddMech("MEDIAMAX");
                if (rootkit) AddMech("ROOTKIT");
            }

            bool isOptical = ctx.MediumType == PhysicalMediumKind.OpticalDisc ||
                ctx.Filesystem is FilesystemFormat.Iso9660 or FilesystemFormat.Udf or FilesystemFormat.Cdfs
                    or FilesystemFormat.RockRidge or FilesystemFormat.Joliet;

            bool securom = HasDriver("securom", "ua80.sys");
            bool safedisc = HasDriver("safedisc", "secdrv");
            bool starforce = HasDriver("starforce", "sfdrv", "sfsync");
            bool atip = HasSector("ATIP_CHECK");
            bool subch = HasSector("SUBCHANNEL_Q_LOCK");
            bool dpm = HasSector("BAD_SECTOR_TRAP") || HasSector("DPM_TIMING_CHECK");
            bool css = HasSector("CSS_SCRAMBLE");
            bool aacs = HasSector("AACS_BUS_ENCRYPTION");

            if (securom || safedisc || starforce ||
                (isOptical && (atip || subch || dpm || css || aacs || xcp || mediamax || rootkit)))
            {
                vectors.Add("OPTICAL_DISC_SOFTWARE_DRM");
                if (securom) AddMech("SECUROM");
                if (safedisc) AddMech("SAFEDISC");
                if (starforce) AddMech("STARFORCE");
                if (atip) AddMech("ATIP");
                if (subch) AddMech("SUBCH");
                if (dpm) AddMech("DPMTRAP");
                if (css) AddMech("CSS");
                if (aacs) AddMech("AACS");
            }

            if (ctx.MediumType == PhysicalMediumKind.Cartridge &&
                (HasSector("CART_LOTCHECK_SIG") || HasSector("NX_XCI_CERT")))
            {
                vectors.Add("SWITCH_CARTRIDGE_DRM_LOCK");
                if (HasSector("CART_LOTCHECK_SIG")) AddMech("LOTCHECK");
                if (HasSector("NX_XCI_CERT")) AddMech("NXROM");
            }

            bool denuvo = HasDriver("denuvo");
            bool storeDrm = ctx.Source == DistributionSource.CommercialStoreDrm;
            if (denuvo || storeDrm)
            {
                vectors.Add("DIGITAL_WRAPPER_DRM_LOCK");
                if (denuvo) AddMech("DENUVO");
                if (storeDrm) AddMech("DIGILOCK");
            }

            if (vectors.Count == 0)
            {
                return new ForensicVerdict(
                    true, "LEGITIMATE_DIGITAL_COPY", "NONE", "DRM-FREE",
                    false, oemExempt, writableExempt,
                    oemExempt
                        ? "Permitted Legitimate OEM Open-Source / Homebrew Disc (Protection Skipped)."
                        : writableExempt
                        ? "Permitted User-Writable Optical Disc (DRM-Free)."
                        : "Clean DRM-Free Distribution Permitted."
                );
            }

            string mediaClass, classCode, platform;
            if (vectors.Contains("SWITCH_CARTRIDGE_DRM_LOCK"))
            {
                mediaClass = "SWITCH_CARTRIDGE"; classCode = "CART-NX"; platform = "NINTENDO_SWITCH_DRM_CARTRIDGE";
            }
            else if (vectors.Contains("OPTICAL_DISC_SOFTWARE_DRM"))
            {
                mediaClass = "OPTICAL_DISC"; classCode = "DISC"; platform = "PHYSICAL_OPTICAL_DISC_DRM";
            }
            else if (vectors.Contains("DIGITAL_WRAPPER_DRM_LOCK"))
            {
                mediaClass = "DIGITAL_BINARY_WRAPPER"; classCode = "DIGI"; platform = "DIGITAL_DOWNLOAD_DRM";
            }
            else
            {
                mediaClass = "ACTIVE_DRM_MEDIA"; classCode = "CDM"; platform = "DRM_ENABLING_MEDIA_FINGERPRINT";
            }

            var sortedVecs = vectors.OrderBy(x => x, StringComparer.Ordinal).ToArray();
            var sortedMechs = mechOrder.Distinct().OrderBy(x => x, StringComparer.Ordinal).ToArray();
            string canonical = $"{mediaClass}::{string.Join("|", sortedVecs)}::{string.Join("+", sortedMechs)}";
            uint digest = ComputeFnv1a32(canonical);
            string subtype = mechOrder.FirstOrDefault() ?? "DRM";
            string fpId = $"DRM-{classCode}-{subtype}-{digest:X8}";

            return new ForensicVerdict(
                false,
                platform,
                fpId,
                $"WM:{fpId}",
                vectors.Contains("SOFTWARE_ROOTKIT_DRM_SHIM") ||
                vectors.Contains("OPTICAL_DISC_SOFTWARE_DRM") ||
                vectors.Contains("DIGITAL_WRAPPER_DRM_LOCK"),
                oemExempt,
                writableExempt,
                $"Trace ID: {fpId} | Blocked DRM: {string.Join(", ", sortedMechs)}"
            );
        }
    }
}
