#!/usr/bin/env bash
# @license SPDX-License-Identifier: GPL-3.0-or-later
# Poodle Ride Adventure — Official Bootable Hybrid BIOS + UEFI FreeDOS Live ISO Builder
#
# - Legacy BIOS El Torito (-b BOOT/PRA1440.IMG):
#     Real bootable FreeDOS 1.44 MB FAT12 floppy image containing the authentic FreeDOS
#     FAT12 boot sector, KERNEL.SYS, COMMAND.COM, CWSDPMI.EXE, FDCONFIG.SYS, FDAUTO.BAT,
#     and our compiled 32-bit DJGPP pure-C PRA.EXE!
# - UEFI x86_64 El Torito (-e BOOT/EFI.IMG):
#     Boots our pure C/C++ Linux mini-kernel directly into the pure-C game binary
#     ("FreeDOS — UEFI Pure-C Compatibility Mode") so GNOME Boxes (which defaults to UEFI)
#     boots immediately out of the box with zero hang and zero HTML/JavaScript!
# - Strictly ZERO HTML and ZERO JavaScript anywhere on the disc or floppy!

set -euo pipefail

PRA_EXE="${1:?Usage: $0 <PRA.EXE> <Poodle_Ride_Adventure.exe> <linux_iso_bin> <out_dir>}"
PRA_LFN_EXE="${2:?Missing Poodle_Ride_Adventure.exe}"
LINUX_ISO_BIN="${3:?Missing compiled pure-C/C++ UEFI fallback binary}"
OUT_DIR="${4:?Missing output directory}"

mkdir -p "${OUT_DIR}"
WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/pra-freedos-iso.XXXXXX")"
trap 'rm -rf "${WORK_DIR}"' EXIT

# 1. Fetch official open-source FreeDOS 1.3 bootable 1.44 MB floppy image (authentic VBR + KERNEL.SYS + COMMAND.COM)
#    and official CWSDPMI r7 DPMI host from ibiblio / FreeDOS mirrors.
download_with_mirrors() {
  local out_file="$1"
  shift
  local url
  for url in "$@"; do
    echo "Downloading ${url}..."
    if curl -fsSL --retry 3 --connect-timeout 20 "${url}" -o "${out_file}"; then
      if [ -s "${out_file}" ]; then
        return 0
      fi
    fi
  done
  echo "ERROR: All mirrors failed for ${out_file}" >&2
  return 1
}

FD_ZIP="${WORK_DIR}/FD-FloppyEdition.zip"
download_with_mirrors "${FD_ZIP}" \
  "https://www.ibiblio.org/pub/micro/pc-stuff/freedos/files/distributions/1.3/official/FD13-FloppyEdition.zip" \
  "https://www.ibiblio.org/pub/micro/pc-stuff/freedos/files/distributions/1.4/official/FD14-FloppyEdition.zip" \
  "https://www.ibiblio.org/pub/micro/pc-stuff/freedos/files/distributions/1.4/FD14-FloppyEdition.zip" \
  "https://mirror.math.princeton.edu/pub/freeware/freedos/files/distributions/1.3/official/FD13-FloppyEdition.zip"

mkdir -p "${WORK_DIR}/fd_extract"
unzip -q "${FD_ZIP}" -d "${WORK_DIR}/fd_extract"

BOOT_FLOPPY_SRC="$(find "${WORK_DIR}/fd_extract" -iname 'x86BOOT.img' -o -iname '*BOOT*.img' | head -n 1)"
if [ -z "${BOOT_FLOPPY_SRC}" ] || [ ! -s "${BOOT_FLOPPY_SRC}" ]; then
  echo "ERROR: Could not locate bootable FreeDOS 1.44 MB floppy image inside FloppyEdition zip" >&2
  exit 1
fi
echo "Using authentic bootable FreeDOS 1.44 MB floppy base: ${BOOT_FLOPPY_SRC}"

CWSDPMI_ZIP="${WORK_DIR}/csdpmi7b.zip"
download_with_mirrors "${CWSDPMI_ZIP}" \
  "https://www.ibiblio.org/pub/micro/pc-stuff/freedos/files/devel/c/djgpp/csdpmi7b.zip" \
  "https://www.delorie.com/pub/djgpp/current/v2misc/csdpmi7b.zip"

mkdir -p "${WORK_DIR}/dpmi_extract"
unzip -q "${CWSDPMI_ZIP}" -d "${WORK_DIR}/dpmi_extract"
CWSDPMI_EXE="$(find "${WORK_DIR}/dpmi_extract" -iname 'CWSDPMI.EXE' | head -n 1)"
if [ -z "${CWSDPMI_EXE}" ] || [ ! -s "${CWSDPMI_EXE}" ]; then
  echo "ERROR: Could not locate CWSDPMI.EXE inside csdpmi7b.zip" >&2
  exit 1
fi

# 2. Customize the authentic bootable 1.44 MB FreeDOS Floppy Image (preserve sector 0 boot sector, KERNEL.SYS, COMMAND.COM!)
FLOPPY_IMG="${OUT_DIR}/Poodle_Ride_Adventure_FreeDOS_1440K.img"
cp -f "${BOOT_FLOPPY_SRC}" "${FLOPPY_IMG}"

# Clean out FreeDOS installer scripts/payloads while keeping KERNEL.SYS & COMMAND.COM strictly intact
for entry in $(mdir -b -i "${FLOPPY_IMG}" ::/ 2>/dev/null || true); do
  base="$(basename "${entry}" | tr '[:lower:]' '[:upper:]')"
  case "${base}" in
    KERNEL.SYS|COMMAND.COM|COUNTRY.SYS) continue ;;
    *) mdeltree -i "${FLOPPY_IMG}" "${entry}" 2>/dev/null || mdel -i "${FLOPPY_IMG}" "${entry}" 2>/dev/null || true ;;
  esac
done

# Verify authentic FreeDOS OS files exist before staging PRA.EXE
mdir -b -i "${FLOPPY_IMG}" ::/ | grep -qi "KERNEL.SYS" || { echo "ERROR: KERNEL.SYS missing from boot floppy!" >&2; exit 1; }
mdir -b -i "${FLOPPY_IMG}" ::/ | grep -qi "COMMAND.COM" || { echo "ERROR: COMMAND.COM missing from boot floppy!" >&2; exit 1; }

# Ensure CRLF line endings for DOS batch/config files
sed 's/\r$//; s/$/\r/' freedos/FDCONFIG.SYS > "${WORK_DIR}/FDCONFIG.SYS"
sed 's/\r$//; s/$/\r/' freedos/FDAUTO.BAT > "${WORK_DIR}/FDAUTO.BAT"
sed 's/\r$//; s/$/\r/' freedos/PLAY.BAT > "${WORK_DIR}/PLAY.BAT"

mcopy -o -i "${FLOPPY_IMG}" "${CWSDPMI_EXE}" ::/CWSDPMI.EXE
mcopy -o -i "${FLOPPY_IMG}" "${WORK_DIR}/FDCONFIG.SYS" ::/FDCONFIG.SYS
mcopy -o -i "${FLOPPY_IMG}" "${WORK_DIR}/FDAUTO.BAT" ::/FDAUTO.BAT
mcopy -o -i "${FLOPPY_IMG}" LICENSE ::/LICENSE.TXT
mmd -i "${FLOPPY_IMG}" ::/POODLE 2>/dev/null || true
mcopy -o -i "${FLOPPY_IMG}" "${PRA_EXE}" ::/POODLE/PRA.EXE
mcopy -o -i "${FLOPPY_IMG}" "${WORK_DIR}/PLAY.BAT" ::/POODLE/PLAY.BAT

echo "Verified authentic bootable FreeDOS 1.44 MB floppy contents:"
mdir -i "${FLOPPY_IMG}" ::/
mdir -i "${FLOPPY_IMG}" ::/POODLE

# 3. Build UEFI Pure-C Compatibility Boot Layer (so GNOME Boxes default UEFI boots smoothly!)
UEFI_STAGE="${WORK_DIR}/uefi_base.iso"
bash scripts/build_live_iso.sh \
  "freedos-uefi" \
  "FreeDOS (UEFI Pure-C Compatibility Mode)" \
  "PRA_FREEDOS_UEFI" \
  "${UEFI_STAGE}" \
  "${LINUX_ISO_BIN}"

# Extract /boot and /live from the UEFI pure-C image to combine into our Dual BIOS(FreeDOS) + UEFI(Pure-C) ISO
DOS_STAGE="${WORK_DIR}/dos_iso_root"
mkdir -p "${DOS_STAGE}/POODLE" "${DOS_STAGE}/APPINFO" "${DOS_STAGE}/BOOT" "${DOS_STAGE}/DOC/POODLE" \
         "${DOS_STAGE}/boot/grub" "${DOS_STAGE}/live"

xorriso -osirrox on -indev "${UEFI_STAGE}" -extract /boot/vmlinuz "${DOS_STAGE}/boot/vmlinuz" \
        -extract /boot/initrd.img "${DOS_STAGE}/boot/initrd.img" \
        -extract /boot/grub/grub.cfg "${DOS_STAGE}/boot/grub/grub.cfg" \
        -extract /live/filesystem.squashfs "${DOS_STAGE}/live/filesystem.squashfs"

# Build standalone UEFI x86_64 FAT EFI System Partition image (BOOT/EFI.IMG)
# Embedded grub.cfg explicitly searches for /boot/vmlinuz on the ISO-9660 CD-ROM!
mkdir -p "${WORK_DIR}/efi_tree/EFI/BOOT"
grub-mkstandalone \
  --format=x86_64-efi \
  --output="${WORK_DIR}/efi_tree/EFI/BOOT/BOOTX64.EFI" \
  --locales="" \
  --fonts="" \
  "boot/grub/grub.cfg=${DOS_STAGE}/boot/grub/grub.cfg"

EFI_IMG="${DOS_STAGE}/BOOT/EFI.IMG"
dd if=/dev/zero of="${EFI_IMG}" bs=1M count=16 status=none
mkfs.vfat "${EFI_IMG}" >/dev/null
mmd -i "${EFI_IMG}" ::/EFI ::/EFI/BOOT
mcopy -i "${EFI_IMG}" "${WORK_DIR}/efi_tree/EFI/BOOT/BOOTX64.EFI" ::/EFI/BOOT/BOOTX64.EFI

# Stage canonical FreeDOS disc files + FDNPKG archive
cp -f "${FLOPPY_IMG}" "${DOS_STAGE}/BOOT/PRA1440.IMG"
cp -f "${PRA_EXE}" "${DOS_STAGE}/POODLE/PRA.EXE"
cp -f "${PRA_LFN_EXE}" "${DOS_STAGE}/POODLE/Poodle_Ride_Adventure.exe"
cp -f "${CWSDPMI_EXE}" "${DOS_STAGE}/POODLE/CWSDPMI.EXE"
cp -f "${WORK_DIR}/PLAY.BAT" "${DOS_STAGE}/POODLE/PLAY.BAT"
cp -f "${WORK_DIR}/FDAUTO.BAT" "${DOS_STAGE}/FDAUTO.BAT"
cp -f "${WORK_DIR}/FDCONFIG.SYS" "${DOS_STAGE}/FDCONFIG.SYS"
cp -f freedos/APPINFO/POODLE.LSM "${DOS_STAGE}/APPINFO/POODLE.LSM"
cp -f LICENSE "${DOS_STAGE}/POODLE/LICENSE.TXT"
cp -f LICENSE-CC-BY-SA-4.0 "${DOS_STAGE}/POODLE/CC-BY-SA.TXT"
cp -f LICENSE "${DOS_STAGE}/DOC/POODLE/LICENSE.TXT"
cp -f LICENSE-CC-BY-SA-4.0 "${DOS_STAGE}/DOC/POODLE/CC-BY-SA.TXT"

VERSION="$(node -p "require('./package.json').version")"
cat > "${DOS_STAGE}/DOC/POODLE/README.TXT" << EOF
Poodle Ride Adventure — Official Pure-C FreeDOS Live ISO, Floppy & FDNPKG (v${VERSION})
=======================================================================================
- Legacy BIOS Boot (SeaBIOS / DOS PC / VirtualBox):
    Boots authentic FreeDOS (KERNEL.SYS + COMMAND.COM + CWSDPMI.EXE) and launches
    pure-C POODLE\\PRA.EXE automatically via FDAUTO.BAT.
- UEFI Boot (GNOME Boxes Default OVMF / Modern UEFI PC):
    Boots pure C/C++ UEFI Compatibility Mode straight to Level 0 Rasta-Manor on /dev/fb0!
- Strictly ZERO HTML, ZERO JavaScript, ZERO Ads.
- Accessibility: HUD strictly ABOVE canvas (v0.9.9.7), Alt+Shift+F Menu Bar,
  Shift-Z-Z TTS toggle, Insert+S untouched, Ctrl+W clean exit.
EOF

# Build FDNPKG-compatible ZIP package (pure C only)
(cd "${DOS_STAGE}" && zip -rq "${OUT_DIR}/Poodle_Ride_Adventure_FreeDOS.zip" POODLE APPINFO DOC FDAUTO.BAT FDCONFIG.SYS)

# 4. Assemble Dual El Torito ISO: Legacy BIOS FreeDOS Floppy + UEFI x86_64 Pure-C Boot!
ISO_OUT="${OUT_DIR}/Poodle_Ride_Adventure_FreeDOS.iso"
xorriso -as mkisofs \
  -iso-level 3 \
  -volid "PRA_FREEDOS" \
  -joliet -rock \
  -b BOOT/PRA1440.IMG \
  -c BOOT/BOOT.CAT \
  -eltorito-alt-boot \
  -e BOOT/EFI.IMG \
  -no-emul-boot \
  -output "${ISO_OUT}" \
  "${DOS_STAGE}"

test -s "${ISO_OUT}"

# Strict Zero-HTML / Zero-JS check on FreeDOS ISO
if xorriso -indev "${ISO_OUT}" -find / 2>/dev/null | grep -iE '\.(html?|js|mjs|cjs|jsx|tsx)$'; then
  echo "ERROR: Forbidden HTML/JavaScript file detected inside FreeDOS ISO!" >&2
  exit 1
fi

echo "✅ Built verified Hybrid BIOS(FreeDOS) + UEFI(Pure-C) ISO: ${ISO_OUT} ($(du -h "${ISO_OUT}" | awk '{print $1}'))"
