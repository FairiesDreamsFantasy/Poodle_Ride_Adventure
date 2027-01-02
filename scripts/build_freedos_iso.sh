#!/usr/bin/env bash
# @license SPDX-License-Identifier: GPL-3.0-or-later
# Poodle Ride Adventure — Official Bootable Hybrid BIOS + UEFI FreeDOS Live ISO,
# Multi-Geometry Floppies, High-Capacity Era Superfloppies & Extended RAM Builder
#
# Scientific Multi-Capacity Removable Media Support (NOT all floppy disks are 1.44 MB or < 4 MB!):
#   Standard Floppies (FAT12):
#     - 720 KB  (3.5" DSDD):       80x2x9x512  =     737,280 bytes
#     - 1.2 MB  (5.25" DSHD):      80x2x15x512 =   1,228,800 bytes (El Torito Type 1)
#     - 1.44 MB (3.5" DSHD):       80x2x18x512 =   1,474,560 bytes (El Torito Type 2)
#     - 2.88 MB (3.5" DSED):       80x2x36x512 =   2,949,120 bytes (El Torito Type 3)
#   High-Capacity Era Superfloppies (> 4 MB, FAT16):
#     - 21 MB   Floptical (3.5"):  40,960x512  =  20,971,520 bytes
#     - 100 MB  Iomega Zip 100:   196,608x512  = 100,663,296 bytes
#     - 120 MB  LS-120 SuperDisk: 246,528x512  = 126,222,336 bytes
#   High-Capacity Optical Discs (ISO-9660 Level 3 + Joliet + Rock Ridge):
#     - CD-ROM (650/700 MB), DVD-ROM (4.7/8.5 GB), BD-ROM (25/50 GB)
#   High-Capacity Extended RAM:
#     - DOS=HIGH,UMB + DOSDATA=UMB + HIMEMX.EXE (up to 4 GB XMS 3.0 when available)
#       + CWSDPMI.EXE 32-bit protected-mode DPMI host + LASTDRIVE=Z (RAM-Disk ready)
#
# - Strictly ZERO HTML and ZERO JavaScript anywhere on any disc or disk!

set -euo pipefail

PRA_EXE="${1:?Usage: $0 <PRA.EXE> <Poodle_Ride_Adventure.exe> <linux_iso_bin> <out_dir>}"
PRA_LFN_EXE="${2:?Missing Poodle_Ride_Adventure.exe}"
LINUX_ISO_BIN="${3:?Missing compiled pure-C/C++ UEFI fallback binary}"
OUT_DIR="${4:?Missing output directory}"

mkdir -p "${OUT_DIR}"
OUT_DIR="$(cd "${OUT_DIR}" && pwd)"
WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/pra-freedos-iso.XXXXXX")"
trap 'rm -rf "${WORK_DIR}"' EXIT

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

# 1. Fetch official open-source FreeDOS FloppyEdition archive & official CWSDPMI r7 DPMI host
FD_ZIP="${WORK_DIR}/FD-FloppyEdition.zip"
download_with_mirrors "${FD_ZIP}" \
  "https://www.ibiblio.org/pub/micro/pc-stuff/freedos/files/distributions/1.3/official/FD13-FloppyEdition.zip" \
  "https://www.ibiblio.org/pub/micro/pc-stuff/freedos/files/distributions/1.4/official/FD14-FloppyEdition.zip" \
  "https://www.ibiblio.org/pub/micro/pc-stuff/freedos/files/distributions/1.4/FD14-FloppyEdition.zip" \
  "https://mirror.math.princeton.edu/pub/freeware/freedos/files/distributions/1.3/official/FD13-FloppyEdition.zip"

mkdir -p "${WORK_DIR}/fd_extract"
unzip -q "${FD_ZIP}" -d "${WORK_DIR}/fd_extract"

# Discover authentic bootable FreeDOS floppy bases by EXACT physical byte geometry
SRC_720K=""
SRC_1200K=""
SRC_1440K=""
SRC_2880K=""

while IFS= read -r img_path; do
  [ -f "${img_path}" ] || continue
  img_size="$(stat -c%s "${img_path}")"
  echo "Discovered FreeDOS boot floppy candidate: ${img_path} (${img_size} bytes)"
  case "${img_size}" in
    737280)
      [ -z "${SRC_720K}" ] && SRC_720K="${img_path}"
      ;;
    1228800)
      [ -z "${SRC_1200K}" ] && SRC_1200K="${img_path}"
      ;;
    1474560)
      [ -z "${SRC_1440K}" ] && SRC_1440K="${img_path}"
      ;;
    2949120)
      [ -z "${SRC_2880K}" ] && SRC_2880K="${img_path}"
      ;;
  esac
done < <(find "${WORK_DIR}/fd_extract" -type f \( -iname 'x86BOOT.img' -o -iname '*BOOT*.img' \) | sort)

if [ -z "${SRC_1440K}" ] && [ -z "${SRC_1200K}" ] && [ -z "${SRC_2880K}" ]; then
  echo "ERROR: No El Torito-compatible bootable FreeDOS floppy image (1.2 MB / 1.44 MB / 2.88 MB) found inside FloppyEdition zip!" >&2
  find "${WORK_DIR}/fd_extract" -type f -iname '*.img' -exec ls -la {} + >&2 || true
  exit 1
fi

# Extract authentic FreeDOS OS core files recursively BEFORE pruning any floppy subdirectories!
# (In FreeDOS 1.3/1.4 FloppyEdition, COMMAND.COM, COUNTRY.SYS, and HIMEMX.EXE often live inside
#  subdirectories like ::/FDOS/BIN/, ::/FREEDOS/BIN/, or ::/BIN/ rather than root ::/!)
mkdir -p "${WORK_DIR}/fd_sys"

extract_dos_file_from_imgs() {
  local target_name="$1"
  local dest_file="$2"
  local img match
  while IFS= read -r img; do
    [ -f "${img}" ] || continue
    match="$(mdir -/ -b -i "${img}" ::/ 2>/dev/null | grep -iE "/${target_name}$" | head -n 1 || true)"
    if [ -n "${match}" ]; then
      if mcopy -o -i "${img}" "${match}" "${dest_file}" 2>/dev/null && [ -s "${dest_file}" ]; then
        echo "Extracted authentic ${target_name} from ${img} (${match})"
        return 0
      fi
    fi
  done < <(
    # Search boot images first, then all remaining FreeDOS diskette images
    for cand in "${SRC_1440K}" "${SRC_1200K}" "${SRC_720K}" "${SRC_2880K}"; do
      [ -n "${cand}" ] && echo "${cand}"
    done
    find "${WORK_DIR}/fd_extract" -type f -iname '*.img' | sort
  )
  return 1
}

FD_KERNEL_SYS="${WORK_DIR}/fd_sys/KERNEL.SYS"
FD_COMMAND_COM="${WORK_DIR}/fd_sys/COMMAND.COM"
FD_COUNTRY_SYS="${WORK_DIR}/fd_sys/COUNTRY.SYS"
FD_HIMEMX_EXE="${WORK_DIR}/fd_sys/HIMEMX.EXE"

if ! extract_dos_file_from_imgs "KERNEL\.SYS" "${FD_KERNEL_SYS}"; then
  echo "ERROR: Could not extract authentic KERNEL.SYS from FreeDOS FloppyEdition images!" >&2
  exit 1
fi
if ! extract_dos_file_from_imgs "COMMAND\.COM" "${FD_COMMAND_COM}"; then
  echo "ERROR: Could not extract authentic COMMAND.COM from FreeDOS FloppyEdition images!" >&2
  exit 1
fi
extract_dos_file_from_imgs "COUNTRY\.SYS" "${FD_COUNTRY_SYS}" || rm -f "${FD_COUNTRY_SYS}"
extract_dos_file_from_imgs "HIMEMX\.EXE" "${FD_HIMEMX_EXE}" || rm -f "${FD_HIMEMX_EXE}"

# Download official CWSDPMI r7 DPMI host (working delorie.com primary mirror first!)
CWSDPMI_ZIP="${WORK_DIR}/csdpmi7b.zip"
download_with_mirrors "${CWSDPMI_ZIP}" \
  "https://www.delorie.com/pub/djgpp/current/v2misc/csdpmi7b.zip" \
  "https://www.ibiblio.org/pub/micro/pc-stuff/freedos/files/devel/c/djgpp/csdpmi7b.zip"

mkdir -p "${WORK_DIR}/dpmi_extract"
unzip -q "${CWSDPMI_ZIP}" -d "${WORK_DIR}/dpmi_extract"
CWSDPMI_EXE="$(find "${WORK_DIR}/dpmi_extract" -iname 'CWSDPMI.EXE' | head -n 1)"
if [ -z "${CWSDPMI_EXE}" ] || [ ! -s "${CWSDPMI_EXE}" ]; then
  echo "ERROR: Could not locate CWSDPMI.EXE inside csdpmi7b.zip" >&2
  exit 1
fi

# Generate DOS CRLF config/batch scripts with dynamic HIMEMX (4 GB XMS 3.0) & COUNTRY.SYS awareness
{
  if [ -s "${FD_HIMEMX_EXE}" ]; then
    echo "!DEVICE=A:\\HIMEMX.EXE"
  fi
  while IFS= read -r line; do
    if echo "${line}" | grep -qi "COUNTRY\.SYS" && [ ! -s "${FD_COUNTRY_SYS}" ]; then
      continue
    fi
    echo "${line}"
  done < freedos/FDCONFIG.SYS
} | sed 's/\r$//; s/$/\r/' > "${WORK_DIR}/FDCONFIG.SYS"

sed 's/\r$//; s/$/\r/' freedos/FDAUTO.BAT > "${WORK_DIR}/FDAUTO.BAT"
sed 's/\r$//; s/$/\r/' freedos/PLAY.BAT > "${WORK_DIR}/PLAY.BAT"

# Helper: populate an authentic bootable FreeDOS floppy image of any standard physical geometry
# preserving Sector 0 VBR while staging verified root KERNEL.SYS & COMMAND.COM.
populate_authentic_boot_floppy() {
  local src_img="$1"
  local dest_img="$2"
  local geom_label="$3"
  local optional_fit="${4:-required}"

  cp -f "${src_img}" "${dest_img}"

  # Clean out FreeDOS installer scripts/subdirectories while keeping root KERNEL.SYS intact
  local entry base
  for entry in $(mdir -b -i "${dest_img}" ::/ 2>/dev/null || true); do
    base="$(basename "${entry}" | tr '[:lower:]' '[:upper:]')"
    case "${base}" in
      KERNEL.SYS|COMMAND.COM|COUNTRY.SYS) continue ;;
      *) mdeltree -i "${dest_img}" "${entry}" 2>/dev/null || mdel -i "${dest_img}" "${entry}" 2>/dev/null || true ;;
    esac
  done

  # Ensure authentic KERNEL.SYS and COMMAND.COM (and optional COUNTRY.SYS / HIMEMX.EXE) are at root ::/
  if ! mdir -b -i "${dest_img}" ::/ | grep -qi "KERNEL\.SYS"; then
    mcopy -o -i "${dest_img}" "${FD_KERNEL_SYS}" ::/KERNEL.SYS
  fi
  if ! mdir -b -i "${dest_img}" ::/ | grep -qi "COMMAND\.COM"; then
    mcopy -o -i "${dest_img}" "${FD_COMMAND_COM}" ::/COMMAND.COM
  fi
  if [ -s "${FD_COUNTRY_SYS}" ] && ! mdir -b -i "${dest_img}" ::/ | grep -qi "COUNTRY\.SYS"; then
    mcopy -o -i "${dest_img}" "${FD_COUNTRY_SYS}" ::/COUNTRY.SYS 2>/dev/null || true
  fi
  if [ -s "${FD_HIMEMX_EXE}" ]; then
    mcopy -o -i "${dest_img}" "${FD_HIMEMX_EXE}" ::/HIMEMX.EXE 2>/dev/null || true
  fi

  mmd -i "${dest_img}" ::/POODLE 2>/dev/null || true
  if ! (
    mcopy -o -i "${dest_img}" "${CWSDPMI_EXE}" ::/CWSDPMI.EXE &&
    mcopy -o -i "${dest_img}" "${WORK_DIR}/FDCONFIG.SYS" ::/FDCONFIG.SYS &&
    mcopy -o -i "${dest_img}" "${WORK_DIR}/FDAUTO.BAT" ::/FDAUTO.BAT &&
    mcopy -o -i "${dest_img}" "${PRA_EXE}" ::/POODLE/PRA.EXE &&
    mcopy -o -i "${dest_img}" "${WORK_DIR}/PLAY.BAT" ::/POODLE/PLAY.BAT
  ); then
    if [ "${optional_fit}" = "optional" ]; then
      echo "NOTE: Payload exceeds ${geom_label} single-disk capacity; skipping optional ${geom_label} floppy image." >&2
      rm -f "${dest_img}"
      return 0
    fi
    echo "ERROR: Failed to fit FreeDOS pure-C payload onto ${geom_label} floppy!" >&2
    rm -f "${dest_img}"
    return 1
  fi

  mcopy -o -i "${dest_img}" LICENSE ::/LICENSE.TXT 2>/dev/null || true

  if ! mdir -b -i "${dest_img}" ::/ | grep -qi "KERNEL\.SYS"; then
    echo "ERROR: KERNEL.SYS verification failed on ${geom_label} floppy!" >&2
    rm -f "${dest_img}"
    return 1
  fi
  if ! mdir -b -i "${dest_img}" ::/ | grep -qi "COMMAND\.COM"; then
    echo "ERROR: COMMAND.COM verification failed on ${geom_label} floppy!" >&2
    rm -f "${dest_img}"
    return 1
  fi
  if ! mdir -b -i "${dest_img}" ::/POODLE | grep -qi "PRA\.EXE"; then
    echo "ERROR: POODLE/PRA.EXE verification failed on ${geom_label} floppy!" >&2
    rm -f "${dest_img}"
    return 1
  fi

  echo "✅ Verified authentic bootable FreeDOS ${geom_label} floppy ($(stat -c%s "${dest_img}") bytes):"
  mdir -i "${dest_img}" ::/
  mdir -i "${dest_img}" ::/POODLE
  return 0
}

# Helper: populate a high-capacity FAT16 removable superfloppy disk image (> 4 MB)
populate_high_capacity_disk() {
  local dest_img="$1"
  local exact_bytes="$2"
  local vol_label="$3"
  local geom_label="$4"

  truncate -s "${exact_bytes}" "${dest_img}"
  mkfs.vfat -F 16 -n "${vol_label}" "${dest_img}" >/dev/null
  mcopy -o -i "${dest_img}" "${FD_KERNEL_SYS}" ::/KERNEL.SYS
  mcopy -o -i "${dest_img}" "${FD_COMMAND_COM}" ::/COMMAND.COM
  [ -s "${FD_COUNTRY_SYS}" ] && mcopy -o -i "${dest_img}" "${FD_COUNTRY_SYS}" ::/COUNTRY.SYS
  [ -s "${FD_HIMEMX_EXE}" ] && mcopy -o -i "${dest_img}" "${FD_HIMEMX_EXE}" ::/HIMEMX.EXE
  mcopy -o -i "${dest_img}" "${CWSDPMI_EXE}" ::/CWSDPMI.EXE
  mcopy -o -i "${dest_img}" "${WORK_DIR}/FDCONFIG.SYS" ::/FDCONFIG.SYS
  mcopy -o -i "${dest_img}" "${WORK_DIR}/FDAUTO.BAT" ::/FDAUTO.BAT
  mcopy -o -i "${dest_img}" LICENSE ::/LICENSE.TXT
  mcopy -o -i "${dest_img}" LICENSE-CC-BY-SA-4.0 ::/CC-BY-SA.TXT
  mmd -i "${dest_img}" ::/POODLE
  mcopy -o -i "${dest_img}" "${PRA_EXE}" ::/POODLE/PRA.EXE
  mcopy -o -i "${dest_img}" "${PRA_LFN_EXE}" ::/POODLE/Poodle_Ride_Adventure.exe
  mcopy -o -i "${dest_img}" "${WORK_DIR}/PLAY.BAT" ::/POODLE/PLAY.BAT
  mdir -b -i "${dest_img}" ::/POODLE | grep -qi "PRA\.EXE"
  echo "✅ Verified High-Capacity FreeDOS ${geom_label} FAT16 image ($(stat -c%s "${dest_img}") bytes)"
}

# 2. Build Multi-Geometry Standard Floppy Images (720 KB / 1.2 MB / 1.44 MB / 2.88 MB)
FLOPPY_720K=""
FLOPPY_1200K=""
FLOPPY_1440K=""
FLOPPY_2880K=""
ELTORITO_FLOPPY=""
ELTORITO_LABEL=""

if [ -n "${SRC_720K}" ]; then
  if populate_authentic_boot_floppy "${SRC_720K}" "${OUT_DIR}/Poodle_Ride_Adventure_FreeDOS_720K.img" "720 KB (3.5\" DSDD)" "optional"; then
    [ -s "${OUT_DIR}/Poodle_Ride_Adventure_FreeDOS_720K.img" ] && FLOPPY_720K="${OUT_DIR}/Poodle_Ride_Adventure_FreeDOS_720K.img"
  fi
fi

if [ -n "${SRC_1200K}" ]; then
  populate_authentic_boot_floppy "${SRC_1200K}" "${OUT_DIR}/Poodle_Ride_Adventure_FreeDOS_1200K.img" "1.2 MB (5.25\" DSHD)" "required"
  FLOPPY_1200K="${OUT_DIR}/Poodle_Ride_Adventure_FreeDOS_1200K.img"
fi

if [ -n "${SRC_1440K}" ]; then
  populate_authentic_boot_floppy "${SRC_1440K}" "${OUT_DIR}/Poodle_Ride_Adventure_FreeDOS_1440K.img" "1.44 MB (3.5\" DSHD)" "required"
  FLOPPY_1440K="${OUT_DIR}/Poodle_Ride_Adventure_FreeDOS_1440K.img"
fi

if [ -n "${SRC_2880K}" ]; then
  populate_authentic_boot_floppy "${SRC_2880K}" "${OUT_DIR}/Poodle_Ride_Adventure_FreeDOS_2880K.img" "2.88 MB (3.5\" DSED)" "required"
  FLOPPY_2880K="${OUT_DIR}/Poodle_Ride_Adventure_FreeDOS_2880K.img"
else
  FLOPPY_2880K="${OUT_DIR}/Poodle_Ride_Adventure_FreeDOS_2880K.img"
  dd if=/dev/zero of="${FLOPPY_2880K}" bs=512 count=5760 status=none
  mkfs.vfat -F 12 -S 512 -s 2 -R 1 -f 2 -r 240 -n "PRA_FD2880" "${FLOPPY_2880K}" >/dev/null
  mcopy -o -i "${FLOPPY_2880K}" "${FD_KERNEL_SYS}" ::/KERNEL.SYS
  mcopy -o -i "${FLOPPY_2880K}" "${FD_COMMAND_COM}" ::/COMMAND.COM
  [ -s "${FD_COUNTRY_SYS}" ] && mcopy -o -i "${FLOPPY_2880K}" "${FD_COUNTRY_SYS}" ::/COUNTRY.SYS
  [ -s "${FD_HIMEMX_EXE}" ] && mcopy -o -i "${FLOPPY_2880K}" "${FD_HIMEMX_EXE}" ::/HIMEMX.EXE
  mcopy -o -i "${FLOPPY_2880K}" "${CWSDPMI_EXE}" ::/CWSDPMI.EXE
  mcopy -o -i "${FLOPPY_2880K}" "${WORK_DIR}/FDCONFIG.SYS" ::/FDCONFIG.SYS
  mcopy -o -i "${FLOPPY_2880K}" "${WORK_DIR}/FDAUTO.BAT" ::/FDAUTO.BAT
  mcopy -o -i "${FLOPPY_2880K}" LICENSE ::/LICENSE.TXT
  mcopy -o -i "${FLOPPY_2880K}" LICENSE-CC-BY-SA-4.0 ::/CC-BY-SA.TXT
  mmd -i "${FLOPPY_2880K}" ::/POODLE
  mcopy -o -i "${FLOPPY_2880K}" "${PRA_EXE}" ::/POODLE/PRA.EXE
  mcopy -o -i "${FLOPPY_2880K}" "${PRA_LFN_EXE}" ::/POODLE/Poodle_Ride_Adventure.exe
  mcopy -o -i "${FLOPPY_2880K}" "${WORK_DIR}/PLAY.BAT" ::/POODLE/PLAY.BAT
  echo "✅ Built 2.88 MB (3.5\" DSED) FreeDOS expanded disk ($(stat -c%s "${FLOPPY_2880K}") bytes)"
fi

# 2b. Build High-Capacity Era Superfloppy Disk Images (> 4 MB: 21 MB Floptical, 100 MB Zip, 120 MB LS-120)
#     Compressed cleanly into a compact ZIP archive so exact byte geometries download fast!
HC_DIR="${WORK_DIR}/high_capacity_disks"
mkdir -p "${HC_DIR}"
populate_high_capacity_disk "${HC_DIR}/Poodle_Ride_Adventure_FreeDOS_Floptical_21M.img" 20971520  "PRA_FLOP21" "21 MB Floptical (3.5\")"
populate_high_capacity_disk "${HC_DIR}/Poodle_Ride_Adventure_FreeDOS_Zip100.img"        100663296 "PRA_ZIP100" "100 MB Iomega Zip 100"
populate_high_capacity_disk "${HC_DIR}/Poodle_Ride_Adventure_FreeDOS_LS120.img"         126222336 "PRA_LS120"  "120 MB LS-120 SuperDisk"
(cd "${HC_DIR}" && zip -9 -q "${OUT_DIR}/Poodle_Ride_Adventure_FreeDOS_HighCapacity_Disks.zip" *.img)
echo "✅ Packed High-Capacity Superfloppy suite: ${OUT_DIR}/Poodle_Ride_Adventure_FreeDOS_HighCapacity_Disks.zip ($(du -h "${OUT_DIR}/Poodle_Ride_Adventure_FreeDOS_HighCapacity_Disks.zip" | awk '{print $1}'))"

# Select an authentic VBR-bearing El Torito-compliant boot floppy for Legacy BIOS CD-ROM boot
if [ -n "${FLOPPY_1440K}" ]; then
  ELTORITO_FLOPPY="${FLOPPY_1440K}"
  ELTORITO_LABEL="1.44 MB (3.5\" DSHD)"
elif [ -n "${FLOPPY_1200K}" ]; then
  ELTORITO_FLOPPY="${FLOPPY_1200K}"
  ELTORITO_LABEL="1.2 MB (5.25\" DSHD)"
elif [ -n "${SRC_2880K}" ] && [ -n "${FLOPPY_2880K}" ]; then
  ELTORITO_FLOPPY="${FLOPPY_2880K}"
  ELTORITO_LABEL="2.88 MB (3.5\" DSED)"
else
  echo "ERROR: No authentic VBR-bearing El Torito boot floppy image was produced!" >&2
  exit 1
fi

ELTORITO_BYTES="$(stat -c%s "${ELTORITO_FLOPPY}")"
case "${ELTORITO_BYTES}" in
  1228800|1474560|2949120)
    echo "Selected El Torito Legacy BIOS boot floppy: ${ELTORITO_FLOPPY} (${ELTORITO_LABEL}, ${ELTORITO_BYTES} bytes)"
    ;;
  *)
    echo "ERROR: El Torito boot image has invalid floppy emulation byte size: ${ELTORITO_BYTES}" >&2
    exit 1
    ;;
esac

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
cp -f "${ELTORITO_FLOPPY}" "${DOS_STAGE}/BOOT/PRABOOT.IMG"
cp -f "${PRA_EXE}" "${DOS_STAGE}/POODLE/PRA.EXE"
cp -f "${PRA_LFN_EXE}" "${DOS_STAGE}/POODLE/Poodle_Ride_Adventure.exe"
cp -f "${CWSDPMI_EXE}" "${DOS_STAGE}/POODLE/CWSDPMI.EXE"
[ -s "${FD_HIMEMX_EXE}" ] && cp -f "${FD_HIMEMX_EXE}" "${DOS_STAGE}/POODLE/HIMEMX.EXE"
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
Poodle Ride Adventure — Official Pure-C FreeDOS Live ISO, Multi-Capacity Disks & FDNPKG (v${VERSION})
=====================================================================================================
- Standard Floppy Disk Images (FAT12):
    * 720 KB  (3.5" DSDD,    737,280 bytes): Poodle_Ride_Adventure_FreeDOS_720K.img  (when payload fits)
    * 1.2 MB  (5.25" DSHD, 1,228,800 bytes): Poodle_Ride_Adventure_FreeDOS_1200K.img
    * 1.44 MB (3.5" DSHD,  1,474,560 bytes): Poodle_Ride_Adventure_FreeDOS_1440K.img
    * 2.88 MB (3.5" DSED,  2,949,120 bytes): Poodle_Ride_Adventure_FreeDOS_2880K.img
- High-Capacity Era Superfloppy Disk Images (> 4 MB, FAT16 — inside HighCapacity_Disks.zip):
    * 21 MB   Floptical (3.5",  20,971,520 bytes): Poodle_Ride_Adventure_FreeDOS_Floptical_21M.img
    * 100 MB  Iomega Zip 100   (100,663,296 bytes): Poodle_Ride_Adventure_FreeDOS_Zip100.img
    * 120 MB  LS-120 SuperDisk (126,222,336 bytes): Poodle_Ride_Adventure_FreeDOS_LS120.img
- High-Capacity Optical Discs (ISO-9660 Level 3 + Joliet + Rock Ridge):
    * Compatible with CD-ROM (650/700 MB), DVD-ROM (4.7/8.5 GB), and BD-ROM (25/50 GB) media.
- High-Capacity Extended RAM Support:
    * Configured with DOS=HIGH,UMB, DOSDATA=UMB, LASTDRIVE=Z, HIMEMX.EXE (up to 4 GB XMS 3.0),
      and 32-bit protected-mode CWSDPMI.EXE (accessing extended RAM and RAM disks cleanly).
- Legacy BIOS Boot (SeaBIOS / DOS PC / VirtualBox):
    Boots authentic FreeDOS (${ELTORITO_LABEL} El Torito image: KERNEL.SYS + COMMAND.COM + CWSDPMI.EXE)
    and launches pure-C POODLE\\PRA.EXE automatically via FDAUTO.BAT.
- UEFI Boot (GNOME Boxes Default OVMF / Modern UEFI PC):
    Boots pure C/C++ UEFI Compatibility Mode straight to Level 0 Rasta-Manor on /dev/fb0!
- Strictly ZERO HTML, ZERO JavaScript, ZERO Ads.
- Accessibility: HUD strictly ABOVE canvas (v0.9.9.7), Alt+Shift+F Menu Bar,
  Shift-Z-Z TTS toggle, Insert+S untouched, Ctrl+W clean exit.
EOF

# Build FDNPKG-compatible ZIP package (pure C only)
(cd "${DOS_STAGE}" && zip -rq "${OUT_DIR}/Poodle_Ride_Adventure_FreeDOS.zip" POODLE APPINFO DOC FDAUTO.BAT FDCONFIG.SYS)

# 4. Assemble Dual El Torito High-Capacity Optical ISO (ISO-9660 Level 3 + Joliet + Rock Ridge)
ISO_OUT="${OUT_DIR}/Poodle_Ride_Adventure_FreeDOS.iso"
xorriso -as mkisofs \
  -iso-level 3 \
  -volid "PRA_FREEDOS" \
  -joliet -rock \
  -b BOOT/PRABOOT.IMG \
  -c BOOT/BOOT.CAT \
  -eltorito-alt-boot \
  -e BOOT/EFI.IMG \
  -no-emul-boot \
  -output "${ISO_OUT}" \
  "${DOS_STAGE}"

test -s "${ISO_OUT}"

# Strict Zero-HTML / Zero-JS check on FreeDOS ISO
if xorriso -indev "${ISO_OUT}" -find / 2>/dev/null | sed "s/^'//; s/'$//" | grep -iE '\.(html?|js|mjs|cjs|jsx|tsx)$'; then
  echo "ERROR: Forbidden HTML/JavaScript file detected inside FreeDOS ISO!" >&2
  exit 1
fi

echo "✅ Built verified Hybrid BIOS(FreeDOS ${ELTORITO_LABEL}) + UEFI(Pure-C) High-Capacity ISO: ${ISO_OUT} ($(du -h "${ISO_OUT}" | awk '{print $1}'))"
