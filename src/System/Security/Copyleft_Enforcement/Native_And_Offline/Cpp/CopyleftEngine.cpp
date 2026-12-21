/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * CopyleftEngine.cpp — C++17 Physical-Media, OEM Disc, Writable Media & Rootkit DRM Forensics
 */

#include "CopyleftEngine.hpp"

#include <algorithm>
#include <iomanip>
#include <set>
#include <sstream>

namespace fdf {
namespace copyleft {

namespace {

std::string toLowerAscii(std::string s) {
  for (char &ch : s) {
    if (ch >= 'A' && ch <= 'Z') ch = static_cast<char>(ch + ('a' - 'A'));
  }
  return s;
}

std::string toUpperAscii(std::string s) {
  for (char &ch : s) {
    if (ch >= 'a' && ch <= 'z') ch = static_cast<char>(ch - ('a' - 'A'));
  }
  return s;
}

bool containsICase(const std::string &haystack, const std::string &needle) {
  return toLowerAscii(haystack).find(toLowerAscii(needle)) != std::string::npos;
}

}  // namespace

uint32_t CopyleftEngine::fnv1a32(const std::string &canonical) {
  uint32_t hash = 0x811c9dc5u;
  for (unsigned char c : canonical) {
    hash ^= static_cast<uint32_t>(c);
    hash *= 0x01000193u;
  }
  return hash;
}

bool CopyleftEngine::isWritableDiscForm(DiscMediaForm form) {
  switch (form) {
    case DiscMediaForm::CDR:
    case DiscMediaForm::CDRW:
    case DiscMediaForm::DVDR:
    case DiscMediaForm::DVDPlusR:
    case DiscMediaForm::DVDRW:
    case DiscMediaForm::DVDPlusRW:
    case DiscMediaForm::DVDRAM:
    case DiscMediaForm::BDR:
    case DiscMediaForm::BDRE:
    case DiscMediaForm::MDisc:
      return true;
    default:
      return false;
  }
}

bool CopyleftEngine::verifySpdxHeader(const std::string &headerText) {
  static const char *kForbidden[] = {"Apache-2.0", "MIT", "BSD-", "ISC", "Unlicense", "GPL-3.0-only"};
  std::istringstream iss(headerText);
  std::string line;
  int count = 0;
  while (std::getline(iss, line) && count < 24) {
    if (containsICase(line, "SPDX-License-Identifier:")) {
      for (const char *bad : kForbidden) {
        if (containsICase(line, bad)) {
          return false;
        }
      }
      if (containsICase(line, "GPL-3.0-or-later") || containsICase(line, "GPL-3.0+")) {
        return true;
      }
    }
    ++count;
  }
  return false;
}

ForensicVerdict CopyleftEngine::evaluate(const PhysicalMediaContext &ctx) {
  ForensicVerdict v;
  v.writableOpticalDiscExempt =
      isWritableDiscForm(ctx.discForm) ||
      ctx.source == DistributionSource::WritableOpticalDisc ||
      ctx.source == DistributionSource::DrmFreeDiscBackup;
  v.oemHomebrewDiscExempt =
      ctx.source == DistributionSource::OemHomebrewDisc ||
      ctx.discForm == DiscMediaForm::OemOpenSourcePressing ||
      (ctx.protectionSkipped && !ctx.oemDiscManufacturer.empty());

  if (ctx.authorizedHomebrew) {
    v.isCompliant = true;
    v.platformType = "HOMEBREW_DEVICE";
    v.consumerReport = "Authorized Homebrew / Modded Console Permitted.";
    return v;
  }

  auto hasDriver = [&](const std::string &token) {
    if (!ctx.autorunTarget.empty() && containsICase(ctx.autorunTarget, token)) return true;
    for (const auto &d : ctx.driverOrFilterNames) {
      if (containsICase(d, token)) return true;
    }
    return false;
  };
  auto hasSector = [&](const std::string &exactFlag) {
    std::string target = toUpperAscii(exactFlag);
    for (const auto &f : ctx.sectorVerificationFlags) {
      if (toUpperAscii(f) == target) return true;
    }
    return false;
  };

  std::set<std::string> vecSet;
  std::set<std::string> mechSet;
  std::vector<std::string> mechOrder;
  auto addMech = [&](const std::string &code) {
    if (mechSet.insert(code).second) mechOrder.push_back(code);
  };

  // Rootkit / Stealth Software DRM Drivers
  bool xcp = hasDriver("$sys$") || hasDriver("aries.sys") || hasDriver("xcp");
  bool mediamax = hasDriver("mediamax") || hasDriver("sbcself");
  bool rootkit = hasDriver("rootkit") || hasDriver("hidesys");
  if (xcp || mediamax || rootkit) {
    vecSet.insert("SOFTWARE_ROOTKIT_DRM_SHIM");
    if (xcp) addMech("XCP");
    if (mediamax) addMech("MEDIAMAX");
    if (rootkit) addMech("ROOTKIT");
  }

  // Optical Disc Software & Topology Traps
  bool isOptical =
      ctx.medium == MediumKind::OpticalDisc ||
      ctx.filesystem == FilesystemFormat::ISO9660 ||
      ctx.filesystem == FilesystemFormat::UDF ||
      ctx.filesystem == FilesystemFormat::CDFS ||
      ctx.filesystem == FilesystemFormat::RockRidge ||
      ctx.filesystem == FilesystemFormat::Joliet;

  bool securom = hasDriver("securom") || hasDriver("ua80.sys");
  bool safedisc = hasDriver("safedisc") || hasDriver("secdrv");
  bool starforce = hasDriver("starforce") || hasDriver("sfdrv") || hasDriver("sfsync");
  bool tages = hasDriver("tages") || hasDriver("atksgt");
  bool atipCheck = hasSector("ATIP_CHECK");
  bool subchLock = hasSector("SUBCHANNEL_Q_LOCK");
  bool dpmTrap = hasSector("BAD_SECTOR_TRAP") || hasSector("DPM_TIMING_CHECK");
  bool cssLock = hasSector("CSS_SCRAMBLE");
  bool aacsLock = hasSector("AACS_BUS_ENCRYPTION");
  bool anyTrap = atipCheck || subchLock || dpmTrap || cssLock || aacsLock;

  if (securom || safedisc || starforce || tages ||
      (isOptical && (anyTrap || xcp || mediamax || rootkit))) {
    vecSet.insert("OPTICAL_DISC_SOFTWARE_DRM");
    if (securom) addMech("SECUROM");
    if (safedisc) addMech("SAFEDISC");
    if (starforce) addMech("STARFORCE");
    if (tages) addMech("TAGES");
    if (atipCheck) addMech("ATIP");
    if (subchLock) addMech("SUBCH");
    if (dpmTrap) addMech("DPMTRAP");
    if (cssLock) addMech("CSS");
    if (aacsLock) addMech("AACS");
  }

  // Switch Cartridges
  if (ctx.medium == MediumKind::Cartridge &&
      (hasSector("CART_LOTCHECK_SIG") || hasSector("NX_XCI_CERT"))) {
    vecSet.insert("SWITCH_CARTRIDGE_DRM_LOCK");
    if (hasSector("CART_LOTCHECK_SIG")) addMech("LOTCHECK");
    if (hasSector("NX_XCI_CERT")) addMech("NXROM");
  }

  // Digital Store / Packer DRM
  bool denuvo = hasDriver("denuvo");
  bool storeDrm = ctx.source == DistributionSource::CommercialStoreDrm;
  if (denuvo || storeDrm) {
    vecSet.insert("DIGITAL_WRAPPER_DRM_LOCK");
    if (denuvo) addMech("DENUVO");
    if (storeDrm) addMech("DIGILOCK");
  }

  if (vecSet.empty()) {
    v.isCompliant = true;
    bool localOrDisc =
        ctx.medium == MediumKind::OpticalDisc ||
        ctx.medium == MediumKind::DigitalPackage ||
        v.writableOpticalDiscExempt ||
        v.oemHomebrewDiscExempt;
    v.platformType = localOrDisc ? "LEGITIMATE_DIGITAL_COPY" : "PC_OPEN_BROWSER";
    v.fingerprintId = "NONE";
    v.watermarkTag = "DRM-FREE";
    if (v.oemHomebrewDiscExempt) {
      v.consumerReport = "Permitted Legitimate OEM Open-Source / Homebrew Disc (Protection Skipped).";
    } else if (v.writableOpticalDiscExempt) {
      v.consumerReport = "Permitted User-Writable Optical Disc (CD-R/DVD-R/BD-R/M-DISC).";
    } else {
      v.consumerReport = "Clean DRM-Free Distribution Permitted.";
    }
    return v;
  }

  v.isCompliant = false;
  v.softwareDrmBlocked =
      vecSet.count("SOFTWARE_ROOTKIT_DRM_SHIM") > 0 ||
      vecSet.count("OPTICAL_DISC_SOFTWARE_DRM") > 0 ||
      vecSet.count("DIGITAL_WRAPPER_DRM_LOCK") > 0;

  std::string mediaClass = "ACTIVE_DRM_MEDIA";
  std::string classCode = "CDM";
  if (vecSet.count("SWITCH_CARTRIDGE_DRM_LOCK")) {
    mediaClass = "SWITCH_CARTRIDGE";
    classCode = "CART-NX";
    v.platformType = "NINTENDO_SWITCH_DRM_CARTRIDGE";
  } else if (vecSet.count("OPTICAL_DISC_SOFTWARE_DRM")) {
    mediaClass = "OPTICAL_DISC";
    classCode = "DISC";
    v.platformType = "PHYSICAL_OPTICAL_DISC_DRM";
  } else if (vecSet.count("DIGITAL_WRAPPER_DRM_LOCK")) {
    mediaClass = "DIGITAL_BINARY_WRAPPER";
    classCode = "DIGI";
    v.platformType = "DIGITAL_DOWNLOAD_DRM";
  } else {
    v.platformType = "DRM_ENABLING_MEDIA_FINGERPRINT";
  }

  std::string joinedVecs;
  for (const auto &s : vecSet) {
    if (!joinedVecs.empty()) joinedVecs += "|";
    joinedVecs += s;
    v.activeVectors.push_back(s);
  }
  std::string joinedMechs;
  for (const auto &m : mechSet) {
    if (!joinedMechs.empty()) joinedMechs += "+";
    joinedMechs += m;
    v.mechanismCodes.push_back(m);
  }

  const std::string canonical = mediaClass + "::" + joinedVecs + "::" + joinedMechs;
  const uint32_t digest = fnv1a32(canonical);
  const std::string subtype = mechOrder.empty() ? "DRM" : mechOrder.front();

  std::ostringstream fp;
  fp << "DRM-" << classCode << "-" << subtype << "-"
     << std::uppercase << std::hex << std::setw(8) << std::setfill('0') << digest;

  v.fingerprintId = fp.str();
  v.watermarkTag = "WM:" + v.fingerprintId;
  v.consumerReport = "Trace ID: " + v.fingerprintId + " | Blocked DRM: " + joinedMechs;
  return v;
}

}  // namespace copyleft
}  // namespace fdf
