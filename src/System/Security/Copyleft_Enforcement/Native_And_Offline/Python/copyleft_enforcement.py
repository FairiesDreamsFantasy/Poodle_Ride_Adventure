#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""
copyleft_enforcement.py — Offline Python 3 Physical-Media & Digital-Copy Forensics Engine
for Poodle Ride Adventure (GNU GPL v3 Section 6 Anti-Tivoization).

Supports:
- Browser-free physical optical discs (ISO9660, UDF, CDFS, RockRidge, Joliet)
- Legitimate OEM open-source/homebrew disc pressings (`protection_skipped=True`)
- User-writable optical discs (CD-R, CD-RW, DVD-R, DVD+R, DVD-RW, BD-R, M-DISC)
- Legitimate DRM-free digital copies (itch.io, Archive.org, AppImage, Flatpak, Snap, DMG, ZIP)
- Sony BMG XCP `$sys$` / MediaMax / SecuROM / SafeDisc / StarForce / Denuvo / Switch Cart DRM detection
- Real recursive filesystem scanning of mounted discs/ISOs for DRM artifacts & SPDX headers
"""

from __future__ import annotations

import dataclasses
import os
import sys
from typing import FrozenSet, Iterable, List, Optional, Sequence, Set, Tuple

WRITABLE_DISC_FORMS: FrozenSet[str] = frozenset({
    "CD_R", "CD_RW", "DVD_R", "DVD_PLUS_R", "DVD_RW",
    "DVD_PLUS_RW", "DVD_RAM", "BD_R", "BD_RE", "M_DISC",
})

LEGITIMATE_SOURCES: FrozenSet[str] = frozenset({
    "OFFICIAL_WEB", "ITCH_IO", "ARCHIVE_ORG", "GIT_REPO", "LOCAL_ARCHIVE",
    "DRM_FREE_DISC_BACKUP", "OEM_HOMEBREW_DISC", "WRITABLE_OPTICAL_DISC",
    "APPIMAGE", "FLATPAK", "SNAP", "DMG", "ZIP",
})

OPTICAL_FILESYSTEMS: FrozenSet[str] = frozenset({
    "ISO9660", "UDF", "CDFS", "ROCKRIDGE", "JOLIET",
})

ROOTKIT_AND_DRM_FILENAMES: Tuple[Tuple[str, str, str], ...] = (
    ("$sys$", "XCP", "Sony BMG XCP-Class Stealth $sys$ Rootkit Driver"),
    ("aries.sys", "XCP", "Sony BMG XCP aries.sys Rootkit Filter Driver"),
    ("sbcself", "MEDIAMAX", "SunnComm MediaMax Disc Filter Driver"),
    ("mediamax", "MEDIAMAX", "SunnComm MediaMax Disc Software DRM"),
    ("ua80.sys", "SECUROM", "SecuROM Optical Disc Copy-Protection Driver"),
    ("securom", "SECUROM", "SecuROM Optical Disc Software DRM"),
    ("secdrv.sys", "SAFEDISC", "SafeDisc secdrv.sys Optical Disc Driver"),
    ("safedisc", "SAFEDISC", "SafeDisc Optical Disc Software DRM"),
    ("sfdrv", "STARFORCE", "StarForce Kernel Driver Disc DRM"),
    ("sfsync", "STARFORCE", "StarForce Driver Synchronization Module"),
    ("starforce", "STARFORCE", "StarForce Kernel Driver Disc DRM"),
    ("atksgt", "TAGES", "Tagès Optical Disc Driver Protection"),
    ("tages", "TAGES", "Tagès Optical Disc Software DRM"),
    ("denuvo", "DENUVO", "Denuvo Anti-Tamper Software DRM"),
    ("irdeto", "IRDETO", "Irdeto Software DRM Wrapper"),
)


def fnv1a_32(canonical: str) -> int:
    """Bit-exact 32-bit FNV-1a matching WebAssembly, C, C++, Rust, and C#."""
    h = 0x811C9DC5
    for byte in canonical.encode("utf-8"):
        h ^= byte
        h = (h * 0x01000193) & 0xFFFFFFFF
    return h


def verify_spdx_header(header_text: str) -> bool:
    allowed = ("gpl-3.0-or-later", "gpl-3.0+")
    forbidden = ("apache-2.0", "mit", "bsd-", "isc", "unlicense", "gpl-3.0-only")
    for line in header_text.splitlines()[:24]:
        low = line.lower()
        if "spdx-license-identifier:" in low:
            expr = low.split("spdx-license-identifier:", 1)[1].strip()
            if any(bad in expr for bad in forbidden):
                return False
            if any(tok in expr for tok in allowed):
                return True
    return False


@dataclasses.dataclass(frozen=True)
class PhysicalMediaDescriptor:
    medium_type: str = "UNKNOWN"
    filesystem_type: str = "UNKNOWN"
    disc_media_form: str = "UNKNOWN"
    distribution_source: str = "UNKNOWN"
    oem_disc_manufacturer: str = ""
    protection_skipped: bool = False
    authorized_homebrew: bool = False
    autorun_target: str = ""
    driver_or_filter_names: Tuple[str, ...] = ()
    sector_verification_flags: Tuple[str, ...] = ()


@dataclasses.dataclass(frozen=True)
class CopyleftVerdict:
    is_compliant: bool
    platform_type: str
    fingerprint_id: str
    watermark_tag: str
    software_drm_blocked: bool
    oem_homebrew_disc_exempt: bool
    writable_optical_disc_exempt: bool
    active_vectors: Tuple[str, ...]
    mechanism_codes: Tuple[str, ...]
    consumer_report: str


def evaluate_copyleft(desc: PhysicalMediaDescriptor) -> CopyleftVerdict:
    writable_exempt = (
        desc.disc_media_form in WRITABLE_DISC_FORMS
        or desc.distribution_source in {"WRITABLE_OPTICAL_DISC", "DRM_FREE_DISC_BACKUP"}
    )
    oem_exempt = (
        desc.distribution_source == "OEM_HOMEBREW_DISC"
        or desc.disc_media_form == "OEM_OPEN_SOURCE_PRESSING"
        or (desc.protection_skipped and bool(desc.oem_disc_manufacturer.strip()))
    )

    if desc.authorized_homebrew:
        return CopyleftVerdict(
            is_compliant=True,
            platform_type="HOMEBREW_DEVICE",
            fingerprint_id="NONE",
            watermark_tag="DRM-FREE",
            software_drm_blocked=False,
            oem_homebrew_disc_exempt=oem_exempt,
            writable_optical_disc_exempt=writable_exempt,
            active_vectors=(),
            mechanism_codes=(),
            consumer_report="Authorized Homebrew / Modded Console Permitted.",
        )

    lower_drivers = tuple(d.lower() for d in desc.driver_or_filter_names)
    lower_autorun = desc.autorun_target.lower()
    upper_flags: Set[str] = {f.upper() for f in desc.sector_verification_flags}

    def has_drv(*needles: str) -> bool:
        return any(n in d for d in lower_drivers for n in needles) or any(
            n in lower_autorun for n in needles
        )

    vectors: Set[str] = set()
    mech_order: List[str] = []

    def add_mech(code: str) -> None:
        if code not in mech_order:
            mech_order.append(code)

    # Rootkit & Stealth Drivers
    xcp = has_drv("$sys$", "aries.sys", "xcp")
    mediamax = has_drv("mediamax", "sbcself")
    rootkit = has_drv("rootkit", "hidesys")
    if xcp or mediamax or rootkit:
        vectors.add("SOFTWARE_ROOTKIT_DRM_SHIM")
        if xcp:
            add_mech("XCP")
        if mediamax:
            add_mech("MEDIAMAX")
        if rootkit:
            add_mech("ROOTKIT")

    # Optical Disc Drivers & Topology Traps
    is_optical = (
        desc.medium_type == "OPTICAL_DISC"
        or desc.filesystem_type in OPTICAL_FILESYSTEMS
    )
    securom = has_drv("securom", "ua80.sys")
    safedisc = has_drv("safedisc", "secdrv")
    starforce = has_drv("starforce", "sfdrv", "sfsync")
    tages = has_drv("tages", "atksgt")
    atip_check = "ATIP_CHECK" in upper_flags
    subch_lock = "SUBCHANNEL_Q_LOCK" in upper_flags
    dpm_trap = "BAD_SECTOR_TRAP" in upper_flags or "DPM_TIMING_CHECK" in upper_flags
    css_lock = "CSS_SCRAMBLE" in upper_flags
    aacs_lock = "AACS_BUS_ENCRYPTION" in upper_flags

    if securom or safedisc or starforce or tages or (
        is_optical and (atip_check or subch_lock or dpm_trap or css_lock or aacs_lock or xcp or mediamax or rootkit)
    ):
        vectors.add("OPTICAL_DISC_SOFTWARE_DRM")
        if securom:
            add_mech("SECUROM")
        if safedisc:
            add_mech("SAFEDISC")
        if starforce:
            add_mech("STARFORCE")
        if tages:
            add_mech("TAGES")
        if atip_check:
            add_mech("ATIP")
        if subch_lock:
            add_mech("SUBCH")
        if dpm_trap:
            add_mech("DPMTRAP")
        if css_lock:
            add_mech("CSS")
        if aacs_lock:
            add_mech("AACS")

    # Switch Cartridges
    if desc.medium_type == "CARTRIDGE" and (
        "CART_LOTCHECK_SIG" in upper_flags or "NX_XCI_CERT" in upper_flags
    ):
        vectors.add("SWITCH_CARTRIDGE_DRM_LOCK")
        if "CART_LOTCHECK_SIG" in upper_flags:
            add_mech("LOTCHECK")
        if "NX_XCI_CERT" in upper_flags:
            add_mech("NXROM")

    # VHS / Cassette
    if desc.medium_type == "VHS_TAPE" and (
        "MACROVISION_AGC" in upper_flags or "CGMS_A" in upper_flags
    ):
        vectors.add("VHS_ANALOG_SIGNAL_DRM")
        add_mech("MACROVISION" if "MACROVISION_AGC" in upper_flags else "CGMSA")

    if desc.medium_type == "AUDIO_CASSETTE" and "FSK_SCRAMBLE" in upper_flags:
        vectors.add("CASSETTE_TONE_SCRAMBLER_DRM")
        add_mech("FSK")

    # Commercial Store / Software Wrapper
    denuvo = has_drv("denuvo")
    irdeto = has_drv("irdeto")
    store_drm = desc.distribution_source == "COMMERCIAL_STORE_DRM"
    if denuvo or irdeto or store_drm:
        vectors.add("DIGITAL_WRAPPER_DRM_LOCK")
        if denuvo:
            add_mech("DENUVO")
        if irdeto:
            add_mech("IRDETO")
        if store_drm:
            add_mech("DIGILOCK")

    if not vectors:
        is_clean_local_or_disc = (
            desc.medium_type in {"OPTICAL_DISC", "DIGITAL_PACKAGE"}
            or desc.distribution_source in LEGITIMATE_SOURCES
            or writable_exempt
            or oem_exempt
        )
        return CopyleftVerdict(
            is_compliant=True,
            platform_type="LEGITIMATE_DIGITAL_COPY" if is_clean_local_or_disc else "PC_OPEN_BROWSER",
            fingerprint_id="NONE",
            watermark_tag="DRM-FREE",
            software_drm_blocked=False,
            oem_homebrew_disc_exempt=oem_exempt,
            writable_optical_disc_exempt=writable_exempt,
            active_vectors=(),
            mechanism_codes=(),
            consumer_report="Permitted Clean DRM-Free Disc / Digital Distribution.",
        )

    if "SWITCH_CARTRIDGE_DRM_LOCK" in vectors:
        media_class, class_code, platform = "SWITCH_CARTRIDGE", "CART-NX", "NINTENDO_SWITCH_DRM_CARTRIDGE"
    elif "OPTICAL_DISC_SOFTWARE_DRM" in vectors:
        media_class, class_code, platform = "OPTICAL_DISC", "DISC", "PHYSICAL_OPTICAL_DISC_DRM"
    elif "VHS_ANALOG_SIGNAL_DRM" in vectors:
        media_class, class_code, platform = "VHS_TAPE", "VHS", "VHS_TAPE_DRM"
    elif "CASSETTE_TONE_SCRAMBLER_DRM" in vectors:
        media_class, class_code, platform = "AUDIO_CASSETTE", "TAPE", "AUDIO_CASSETTE_DRM"
    elif "DIGITAL_WRAPPER_DRM_LOCK" in vectors:
        media_class, class_code, platform = "DIGITAL_BINARY_WRAPPER", "DIGI", "DIGITAL_DOWNLOAD_DRM"
    else:
        media_class, class_code, platform = "ACTIVE_DRM_MEDIA", "CDM", "DRM_ENABLING_MEDIA_FINGERPRINT"

    sorted_vecs = tuple(sorted(vectors))
    sorted_mechs = tuple(sorted(set(mech_order)))
    canonical = f"{media_class}::{'|'.join(sorted_vecs)}::{'+'.join(sorted_mechs)}"
    digest = fnv1a_32(canonical)
    subtype = mech_order[0] if mech_order else "DRM"
    fp_id = f"DRM-{class_code}-{subtype}-{digest:08X}"

    return CopyleftVerdict(
        is_compliant=False,
        platform_type=platform,
        fingerprint_id=fp_id,
        watermark_tag=f"WM:{fp_id}",
        software_drm_blocked=bool(
            vectors & {"SOFTWARE_ROOTKIT_DRM_SHIM", "OPTICAL_DISC_SOFTWARE_DRM", "DIGITAL_WRAPPER_DRM_LOCK"}
        ),
        oem_homebrew_disc_exempt=oem_exempt,
        writable_optical_disc_exempt=writable_exempt,
        active_vectors=sorted_vecs,
        mechanism_codes=sorted_mechs,
        consumer_report=f"Trace ID: {fp_id} | Medium: {media_class} | Blocked DRM: {', '.join(sorted_mechs)}",
    )


def scan_directory_for_drm_artifacts(root_path: str, oem_open_source: bool = False) -> CopyleftVerdict:
    """Walks an extracted disc image, folder, or writable medium offline to audit DRM drivers."""
    discovered_drivers: List[str] = []
    autorun_target = ""
    for dirpath, _dirnames, filenames in os.walk(root_path):
        for fname in filenames:
            low = fname.lower()
            full_rel = os.path.relpath(os.path.join(dirpath, fname), root_path).lower()
            for token, _code, _desc in ROOTKIT_AND_DRM_FILENAMES:
                if token in low or token in full_rel:
                    discovered_drivers.append(fname)
            if low == "autorun.inf":
                try:
                    with open(os.path.join(dirpath, fname), "r", encoding="utf-8", errors="ignore") as f:
                        autorun_target = f.read(1024).lower()
                except OSError:
                    pass

    return evaluate_copyleft(
        PhysicalMediaDescriptor(
            medium_type="OPTICAL_DISC",
            filesystem_type="ISO9660",
            disc_media_form="OEM_OPEN_SOURCE_PRESSING" if oem_open_source else "PRESSED_ROM",
            distribution_source="OEM_HOMEBREW_DISC" if oem_open_source else "UNKNOWN",
            protection_skipped=oem_open_source,
            oem_disc_manufacturer="Open Optical Mfg" if oem_open_source else "",
            autorun_target=autorun_target,
            driver_or_filter_names=tuple(discovered_drivers),
        )
    )


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "--scan":
        result = scan_directory_for_drm_artifacts(sys.argv[2])
        print(result.consumer_report)
        sys.exit(0 if result.is_compliant else 2)
