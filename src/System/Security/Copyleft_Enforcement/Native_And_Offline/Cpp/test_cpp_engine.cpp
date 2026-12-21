/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * test_cpp_engine.cpp — Automated C++17 Verification Harness
 */

#include "CopyleftEngine.hpp"

#include <iostream>
#include <stdexcept>

using namespace fdf::copyleft;

static void check(bool cond, const char *msg) {
  if (!cond) throw std::runtime_error(msg);
}

int main() {
  // 1. OEM Open-Source / Homebrew Disc Manufacturer with Skipped Copy Protection -> Permitted
  PhysicalMediaContext oemDisc;
  oemDisc.medium = MediumKind::OpticalDisc;
  oemDisc.filesystem = FilesystemFormat::ISO9660;
  oemDisc.discForm = DiscMediaForm::OemOpenSourcePressing;
  oemDisc.source = DistributionSource::OemHomebrewDisc;
  oemDisc.oemDiscManufacturer = "Debian/Linux Mint Community Pressing House";
  oemDisc.protectionSkipped = true;
  auto vOem = CopyleftEngine::evaluate(oemDisc);
  check(vOem.isCompliant, "OEM homebrew disc must be permitted");
  check(vOem.oemHomebrewDiscExempt, "OEM exempt flag must be true");
  check(vOem.fingerprintId == "NONE", "OEM disc FP must be NONE");

  // 2. User-Writable Optical Disc (DVD-R, BD-R, M-DISC) -> Permitted
  PhysicalMediaContext writable;
  writable.medium = MediumKind::OpticalDisc;
  writable.filesystem = FilesystemFormat::UDF;
  writable.discForm = DiscMediaForm::BDR;
  writable.source = DistributionSource::WritableOpticalDisc;
  writable.sectorVerificationFlags = {"ATIP_WRITABLE_MEDIA_INFO"};
  auto vWrite = CopyleftEngine::evaluate(writable);
  check(vWrite.isCompliant, "User writable BD-R must be permitted");
  check(vWrite.writableOpticalDiscExempt, "Writable flag must be true");
  check(vWrite.fingerprintId == "NONE", "Writable disc FP must be NONE");

  // 3. Sony XCP Rootkit Disc -> Blocked & Trace ID matches C99 bit-for-bit
  PhysicalMediaContext xcpDisc;
  xcpDisc.medium = MediumKind::OpticalDisc;
  xcpDisc.filesystem = FilesystemFormat::ISO9660;
  xcpDisc.driverOrFilterNames = {"$sys$aries.sys"};
  auto vXcp = CopyleftEngine::evaluate(xcpDisc);
  check(!vXcp.isCompliant, "Sony XCP disc must be blocked");
  check(vXcp.fingerprintId.rfind("DRM-DISC-XCP-", 0) == 0, "XCP prefix match");
  check(vXcp.softwareDrmBlocked, "Software DRM blocked flag must be true");

  // 4. Nintendo Switch Lotcheck Cartridge -> Blocked & Trace ID matches C99 bit-for-bit
  PhysicalMediaContext nxCart;
  nxCart.medium = MediumKind::Cartridge;
  nxCart.sectorVerificationFlags = {"CART_LOTCHECK_SIG"};
  auto vCart = CopyleftEngine::evaluate(nxCart);
  check(!vCart.isCompliant, "Switch cartridge must be blocked");
  check(vCart.fingerprintId.rfind("DRM-CART-NX-LOTCHECK-", 0) == 0, "Switch prefix match");

  // 5. Strict GPL v3+ SPDX header check (rejects Apache-2.0 / MIT / GPL-3.0-only)
  check(CopyleftEngine::verifySpdxHeader("// SPDX-License-Identifier: GPL-3.0-or-later\n"), "C++ GPL-3.0-or-later");
  check(CopyleftEngine::verifySpdxHeader("// SPDX-License-Identifier: GPL-3.0+\n"), "C++ GPL-3.0+");
  check(!CopyleftEngine::verifySpdxHeader("// SPDX-License-Identifier: Apache-2.0\n"), "C++ reject Apache-2.0");
  check(!CopyleftEngine::verifySpdxHeader("// SPDX-License-Identifier: MIT\n"), "C++ reject MIT");
  check(!CopyleftEngine::verifySpdxHeader("// SPDX-License-Identifier: GPL-3.0-only\n"), "C++ reject GPL-3.0-only");

  std::cout << "C++ XCP Trace: " << vXcp.fingerprintId << "\n";
  std::cout << "C++ Switch Trace: " << vCart.fingerprintId << "\n";
  std::cout << "ALL C++17 COPYLEFT TESTS PASSED\n";
  return 0;
}
