/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * copyleft_core.h — Standalone C99 GNU GPL v3 Copyleft & Physical-Media Forensics Engine
 *
 * Designed for physical optical discs, FreeDOS (DJGPP/OpenWatcom), native C/C++ ports,
 * homebrew cartridge loaders, and offline disc verification with ZERO browser or JS dependency.
 * Also guarantees full immunity for legitimate OEM open-source/homebrew pressings
 * (`protection_skipped`), user-writable optical discs (`CD-R`, `CD-RW`, `DVD-R`,
 * `DVD+R`, `BD-R`, `M-DISC`), and DRM-free digital packages.
 */

#ifndef FDF_COPYLEFT_CORE_H
#define FDF_COPYLEFT_CORE_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef enum {
  FDF_MEDIUM_UNKNOWN = 0,
  FDF_MEDIUM_OPTICAL_DISC = 1,
  FDF_MEDIUM_CARTRIDGE = 2,
  FDF_MEDIUM_VHS_TAPE = 3,
  FDF_MEDIUM_AUDIO_CASSETTE = 4,
  FDF_MEDIUM_DIGITAL_PACKAGE = 5
} FdfPhysicalMediumKind;

typedef enum {
  FDF_FS_UNKNOWN = 0,
  FDF_FS_ISO9660 = 1,
  FDF_FS_UDF = 2,
  FDF_FS_CDFS = 3,
  FDF_FS_ROCKRIDGE = 4,
  FDF_FS_JOLIET = 5,
  FDF_FS_FAT32 = 6,
  FDF_FS_EXT4 = 7
} FdfFilesystemFormat;

typedef enum {
  FDF_DISC_UNKNOWN = 0,
  FDF_DISC_PRESSED_ROM = 1,
  FDF_DISC_CD_R = 2,
  FDF_DISC_CD_RW = 3,
  FDF_DISC_DVD_R = 4,
  FDF_DISC_DVD_PLUS_R = 5,
  FDF_DISC_DVD_RW = 6,
  FDF_DISC_DVD_PLUS_RW = 7,
  FDF_DISC_DVD_RAM = 8,
  FDF_DISC_BD_R = 9,
  FDF_DISC_BD_RE = 10,
  FDF_DISC_M_DISC = 11,
  FDF_DISC_OEM_OPEN_SOURCE = 12
} FdfDiscMediaForm;

typedef enum {
  FDF_DIST_UNKNOWN = 0,
  FDF_DIST_OFFICIAL_WEB = 1,
  FDF_DIST_ITCH_IO = 2,
  FDF_DIST_ARCHIVE_ORG = 3,
  FDF_DIST_GIT_REPO = 4,
  FDF_DIST_LOCAL_ARCHIVE = 5,
  FDF_DIST_DRM_FREE_DISC_BACKUP = 6,
  FDF_DIST_OEM_HOMEBREW_DISC = 7,
  FDF_DIST_WRITABLE_OPTICAL_DISC = 8,
  FDF_DIST_APPIMAGE = 9,
  FDF_DIST_FLATPAK = 10,
  FDF_DIST_SNAP = 11,
  FDF_DIST_DMG = 12,
  FDF_DIST_ZIP = 13,
  FDF_DIST_COMMERCIAL_STORE_DRM = 99
} FdfDistributionSource;

typedef enum {
  FDF_PLATFORM_PC_OPEN_BROWSER = 0,
  FDF_PLATFORM_LEGITIMATE_DIGITAL_COPY = 1,
  FDF_PLATFORM_HOMEBREW_DEVICE = 2,
  FDF_PLATFORM_PHYSICAL_OPTICAL_DISC_DRM = 3,
  FDF_PLATFORM_DIGITAL_DOWNLOAD_DRM = 4,
  FDF_PLATFORM_NINTENDO_SWITCH_DRM_CARTRIDGE = 5,
  FDF_PLATFORM_VHS_TAPE_DRM = 6,
  FDF_PLATFORM_AUDIO_CASSETTE_DRM = 7,
  FDF_PLATFORM_SERVER_SIDE_DRM = 8,
  FDF_PLATFORM_DRM_ENABLING_MEDIA_FINGERPRINT = 9
} FdfPlatformResult;

/* Bitmask constants shared across C, C++, Rust, C#, Python, and WebAssembly */
#define FDF_VEC_OPTICAL_DISC_DRM        (1u << 0)
#define FDF_VEC_SWITCH_CARTRIDGE_DRM    (1u << 1)
#define FDF_VEC_VHS_ANALOG_DRM          (1u << 2)
#define FDF_VEC_CASSETTE_TONE_DRM       (1u << 3)
#define FDF_VEC_DIGITAL_WRAPPER_DRM     (1u << 4)
#define FDF_VEC_SERVER_LICENSE_WALL     (1u << 5)
#define FDF_VEC_SOFTWARE_ROOTKIT_SHIM   (1u << 6)
#define FDF_VEC_EME_FORCED_KEY          (1u << 7)
#define FDF_VEC_HDCP_OUTPUT_LOCK        (1u << 8)
#define FDF_VEC_TPM_ATTESTATION_LOCK    (1u << 9)
#define FDF_VEC_LICENSE_STRIP_HIJACK    (1u << 10)

typedef struct {
  FdfPhysicalMediumKind medium_type;
  FdfFilesystemFormat filesystem;
  FdfDiscMediaForm disc_media_form;
  FdfDistributionSource distribution_source;
  const char *oem_disc_manufacturer;
  int protection_skipped;
  int is_authorized_homebrew;
  int is_freedos_or_open_os;
  const char *autorun_target;
  const char *const *driver_names;
  size_t driver_count;
  const char *const *sector_flags;
  size_t sector_flag_count;
  uint32_t runtime_drm_flags;
} FdfPhysicalMediaInput;

typedef struct {
  int is_compliant;
  FdfPlatformResult platform;
  uint32_t active_vector_mask;
  int software_drm_blocked;
  int is_writable_disc_exempt;
  int is_oem_homebrew_disc_exempt;
  char media_class_code[16];
  char subtype_code[16];
  char fingerprint_id[64];
  char watermark_tag[72];
  char summary[256];
} FdfCopyleftVerdict;

/** Deterministic 32-bit FNV-1a hash matching JS/WASM/Python/Rust/C# bit-for-bit. */
uint32_t fdf_fnv1a_32(const char *data, size_t len);

/** Case-insensitive substring helper (ASCII safe, zero locale dependencies). */
int fdf_contains_icase(const char *haystack, const char *needle);

/** Returns 1 if disc_media_form is a user-writable optical medium (CD-R, DVD-R, BD-R, M-DISC, etc.). */
int fdf_is_writable_disc_form(FdfDiscMediaForm form);

/** Verifies presence of an approved GNU GPL / copyleft SPDX identifier within the first 24 lines. */
int fdf_verify_spdx_header(const char *header_text);

/** Evaluates physical/digital media & emits deterministic unique Trace ID + watermark tag. */
FdfCopyleftVerdict fdf_evaluate_copyleft(const FdfPhysicalMediaInput *input);

#ifdef __cplusplus
}
#endif

#endif /* FDF_COPYLEFT_CORE_H */
