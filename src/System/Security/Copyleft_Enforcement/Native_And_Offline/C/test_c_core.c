/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * test_c_core.c — Automated Verification Suite for C99 Copyleft Core Engine
 */

#include "copyleft_core.h"

#include <stdio.h>
#include <string.h>

static int assert_true(int cond, const char *msg) {
  if (!cond) {
    fprintf(stderr, "FAIL: %s\n", msg);
    return 0;
  }
  return 1;
}

int main(void) {
  int ok = 1;

  /* 1. Legitimate OEM Open-Source / Homebrew Disc (Protection Skipped) MUST pass cleanly */
  {
    FdfPhysicalMediaInput oem;
    FdfCopyleftVerdict v;
    memset(&oem, 0, sizeof(oem));
    oem.medium_type = FDF_MEDIUM_OPTICAL_DISC;
    oem.filesystem = FDF_FS_ISO9660;
    oem.disc_media_form = FDF_DISC_OEM_OPEN_SOURCE;
    oem.distribution_source = FDF_DIST_OEM_HOMEBREW_DISC;
    oem.oem_disc_manufacturer = "LibrePress Open Optical Mfg";
    oem.protection_skipped = 1;
    v = fdf_evaluate_copyleft(&oem);
    ok &= assert_true(v.is_compliant == 1, "OEM homebrew disc should be compliant");
    ok &= assert_true(v.is_oem_homebrew_disc_exempt == 1, "OEM exempt flag set");
    ok &= assert_true(strcmp(v.fingerprint_id, "NONE") == 0, "OEM disc FP must be NONE");
  }

  /* 2. User-Writable Discs (CD-R, DVD-R, BD-R, M-DISC) MUST pass cleanly */
  {
    FdfDiscMediaForm forms[] = {FDF_DISC_CD_R, FDF_DISC_CD_RW, FDF_DISC_DVD_R, FDF_DISC_BD_R, FDF_DISC_M_DISC};
    const char *benign_flags[] = {"ATIP_WRITABLE_MEDIA_INFO"};
    size_t i;
    for (i = 0; i < sizeof(forms) / sizeof(forms[0]); ++i) {
      FdfPhysicalMediaInput wr;
      FdfCopyleftVerdict v;
      memset(&wr, 0, sizeof(wr));
      wr.medium_type = FDF_MEDIUM_OPTICAL_DISC;
      wr.filesystem = FDF_FS_ISO9660;
      wr.disc_media_form = forms[i];
      wr.distribution_source = FDF_DIST_WRITABLE_OPTICAL_DISC;
      wr.sector_flags = benign_flags;
      wr.sector_flag_count = 1;
      v = fdf_evaluate_copyleft(&wr);
      ok &= assert_true(v.is_compliant == 1, "Writable disc must be compliant");
      ok &= assert_true(v.is_writable_disc_exempt == 1, "Writable exempt flag set");
      ok &= assert_true(strcmp(v.fingerprint_id, "NONE") == 0, "Writable disc FP must be NONE");
    }
  }

  /* 3. Sony XCP $sys$ Rootkit Disc MUST be blocked with deterministic unique Trace ID */
  {
    const char *drivers[] = {"$sys$aries.sys"};
    FdfPhysicalMediaInput xcp;
    FdfCopyleftVerdict v;
    memset(&xcp, 0, sizeof(xcp));
    xcp.medium_type = FDF_MEDIUM_OPTICAL_DISC;
    xcp.filesystem = FDF_FS_ISO9660;
    xcp.autorun_target = "autorun.exe";
    xcp.driver_names = drivers;
    xcp.driver_count = 1;
    v = fdf_evaluate_copyleft(&xcp);
    ok &= assert_true(v.is_compliant == 0, "XCP disc must be blocked");
    ok &= assert_true(v.platform == FDF_PLATFORM_PHYSICAL_OPTICAL_DISC_DRM, "XCP disc platform");
    ok &= assert_true(strncmp(v.fingerprint_id, "DRM-DISC-XCP-", 13) == 0, "XCP unique prefix");
    ok &= assert_true(v.software_drm_blocked == 1, "Software DRM blocked flag");
    printf("C XCP Trace: %s (%s)\n", v.fingerprint_id, v.watermark_tag);
  }

  /* 4. Nintendo Switch Counterfeit Cartridge MUST emit DRM-CART-NX-* + WM stamp */
  {
    const char *flags[] = {"CART_LOTCHECK_SIG"};
    FdfPhysicalMediaInput cart;
    FdfCopyleftVerdict v;
    memset(&cart, 0, sizeof(cart));
    cart.medium_type = FDF_MEDIUM_CARTRIDGE;
    cart.sector_flags = flags;
    cart.sector_flag_count = 1;
    v = fdf_evaluate_copyleft(&cart);
    ok &= assert_true(v.is_compliant == 0, "Switch DRM cartridge blocked");
    ok &= assert_true(strncmp(v.fingerprint_id, "DRM-CART-NX-LOTCHECK-", 21) == 0, "Switch cart prefix");
    printf("C Switch Trace: %s (%s)\n", v.fingerprint_id, v.watermark_tag);
  }

  /* 5. Strict GPL v3+ SPDX header check (accepts GPL-3.0-or-later / GPL-3.0+, rejects Apache-2.0 / MIT / GPL-3.0-only) */
  ok &= assert_true(
      fdf_verify_spdx_header("/* SPDX-License-Identifier: GPL-3.0-or-later */\n") == 1,
      "SPDX GPL-3.0-or-later check");
  ok &= assert_true(
      fdf_verify_spdx_header("/* SPDX-License-Identifier: GPL-3.0+ */\n") == 1,
      "SPDX GPL-3.0+ check");
  ok &= assert_true(
      fdf_verify_spdx_header("/* SPDX-License-Identifier: Apache-2.0 */\n") == 0,
      "SPDX Apache-2.0 must be rejected");
  ok &= assert_true(
      fdf_verify_spdx_header("/* SPDX-License-Identifier: MIT */\n") == 0,
      "SPDX MIT must be rejected");
  ok &= assert_true(
      fdf_verify_spdx_header("/* SPDX-License-Identifier: GPL-3.0-only */\n") == 0,
      "SPDX GPL-3.0-only must be rejected in favor of GPL v3 or later");

  if (!ok) return 1;
  printf("ALL C99 COPYLEFT TESTS PASSED\n");
  return 0;
}
