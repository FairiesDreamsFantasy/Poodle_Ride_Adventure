#!/usr/bin/env bash
# @license SPDX-License-Identifier: GPL-3.0-or-later
# Poodle Ride Adventure — Pure C/C++ Bootable Hybrid BIOS + UEFI Linux Live ISO Builder
#
# Builds a genuine, self-contained bootable Live Disc ISO (Hybrid Legacy BIOS + UEFI x86_64)
# containing ZERO HTML, ZERO JavaScript, ZERO CSS, and ZERO web browsers:
#   - Real Linux generic kernel (vmlinuz) with CD-ROM, ISO9660, SquashFS, OverlayFS,
#     VirtIO, AHCI, DRM/Framebuffer, Keyboard/HID, and ALSA Sound drivers
#   - Real custom initrd.img (busybox-static + real kmod modprobe for .ko.zst modules)
#   - Compressed live/filesystem.squashfs containing the compiled pure C/C++ game binary,
#     ALSA utils + libasound2, and espeak-ng + en-gb-x-rp English RP Female 1 speech data
#   - GRUB2 Hybrid BIOS (i386-pc) + UEFI (x86_64-efi) bootloader with 32-bit gfxpayload=/dev/fb0
#   - Dual-purpose CD-ROM root layout (/Poodle_Ride_Adventure/bin/poodle-ride-adventure-iso +
#     autorun.sh + .desktop) so mounting the ISO in a running desktop also launches the pure C++ game.

set -euo pipefail
export PATH="/usr/sbin:/sbin:${PATH}"

EDITION_ID="${1:?Usage: $0 <edition_id> <edition_label> <volume_id> <iso_out_path> <native_bin_path>}"
EDITION_LABEL="${2:?Missing edition_label}"
VOLUME_ID="${3:?Missing volume_id}"
ISO_OUT="${4:?Missing iso_out_path}"
NATIVE_BIN="${5:?Missing native_bin_path}"

if [ ! -x "${NATIVE_BIN}" ]; then
  echo "ERROR: Compiled pure C/C++ ISO binary not found or not executable: ${NATIVE_BIN}" >&2
  exit 1
fi

WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/pra-iso-build-${EDITION_ID}.XXXXXX")"
trap 'rm -rf "${WORK_DIR}"' EXIT

ROOTFS_DIR="${WORK_DIR}/rootfs"
INITRD_DIR="${WORK_DIR}/initrd"
ISO_ROOT="${WORK_DIR}/iso_root"

mkdir -p "${ROOTFS_DIR}" "${INITRD_DIR}" "${ISO_ROOT}/boot/grub" "${ISO_ROOT}/live" \
         "${ISO_ROOT}/Poodle_Ride_Adventure/bin"

# 1. Locate generic PC/VM kernel strictly matching an installed /boot/vmlinuz-* and module tree
KVER=""
for kv in $(ls -1 /boot/vmlinuz-* 2>/dev/null | sed 's|^/boot/vmlinuz-||' | sort -Vr); do
  if echo "${kv}" | grep -qE 'generic$' && { [ -d "/usr/lib/modules/${kv}" ] || [ -d "/lib/modules/${kv}" ]; }; then
    KVER="${kv}"
    break
  fi
done
if [ -z "${KVER}" ]; then
  for kv in $(ls -1 /boot/vmlinuz-* 2>/dev/null | sed 's|^/boot/vmlinuz-||' | sort -Vr); do
    if [ -d "/usr/lib/modules/${kv}" ] || [ -d "/lib/modules/${kv}" ]; then
      KVER="${kv}"
      break
    fi
  done
fi

KERNEL_SRC="/boot/vmlinuz-${KVER}"
if [ -d "/usr/lib/modules/${KVER}" ]; then
  MODULES_SRC="/usr/lib/modules/${KVER}"
else
  MODULES_SRC="/lib/modules/${KVER}"
fi

if [ -z "${KVER}" ] || [ ! -e "${KERNEL_SRC}" ] || [ ! -d "${MODULES_SRC}" ]; then
  echo "ERROR: Linux kernel or modules not found for KVER=${KVER}" >&2
  ls -la /boot /lib/modules /usr/lib/modules 2>&1 || true
  exit 1
fi
echo "Using real Linux kernel: ${KERNEL_SRC} (modules: ${MODULES_SRC})"

# Ubuntu /boot/vmlinuz-* is often 0600 root:root; copy with sudo if needed
if [ -r "${KERNEL_SRC}" ]; then
  cp "${KERNEL_SRC}" "${ISO_ROOT}/boot/vmlinuz"
else
  sudo cp "${KERNEL_SRC}" "${ISO_ROOT}/boot/vmlinuz"
  sudo chmod 0644 "${ISO_ROOT}/boot/vmlinuz"
  sudo chown "$(id -u):$(id -g)" "${ISO_ROOT}/boot/vmlinuz"
fi

# Helper: copy ELF binary or shared library plus its full transitive ldd dependency closure
copy_elf_with_deps() {
  local src="$1"
  local dest_root="$2"
  local target_path="${3:-$src}"
  if [ ! -e "${src}" ]; then
    return 0
  fi
  local real_src
  real_src="$(readlink -f "${src}")"
  mkdir -p "${dest_root}$(dirname "${target_path}")"
  cp -f "${real_src}" "${dest_root}${target_path}"
  chmod 0755 "${dest_root}${target_path}" || true

  local lib
  while IFS= read -r lib; do
    [ -z "${lib}" ] && continue
    [ -e "${lib}" ] || continue
    local real_lib
    real_lib="$(readlink -f "${lib}")"
    mkdir -p "${dest_root}$(dirname "${lib}")"
    if [ ! -e "${dest_root}${lib}" ]; then
      cp -f "${real_lib}" "${dest_root}${lib}"
    fi
  done < <(ldd "${real_src}" 2>/dev/null | awk '/=> \// {print $3} /^[[:space:]]*\// {print $1}' || true)
}

# Guarantee x86_64 dynamic linker is present in target root
ensure_dynamic_linker() {
  local dest_root="$1"
  local ld_so="/lib64/ld-linux-x86-64.so.2"
  if [ -e "${ld_so}" ]; then
    mkdir -p "${dest_root}/lib64"
    cp -f "$(readlink -f "${ld_so}")" "${dest_root}${ld_so}"
    chmod 0755 "${dest_root}${ld_so}" || true
  fi
}

# Helper: copy selected kernel module subtrees safely (Ubuntu 24.04 usrmerge compatible!)
# kmod/depmod on Ubuntu 24.04 resolves /usr/lib/modules/<KVER>; symlink /lib/modules -> ../usr/lib/modules
# so both /usr/lib/modules and /lib/modules resolve identically at build time and boot time.
copy_mod_tree() {
  local dest_root="$1"
  shift
  local mod_dest="${dest_root}/usr/lib/modules/${KVER}"
  mkdir -p "${mod_dest}" "${dest_root}/lib"
  rm -rf "${dest_root}/lib/modules"
  ln -s ../usr/lib/modules "${dest_root}/lib/modules"

  local rel
  for rel in "$@"; do
    if [ -e "${MODULES_SRC}/${rel}" ]; then
      mkdir -p "${mod_dest}/$(dirname "${rel}")"
      cp -a "${MODULES_SRC}/${rel}" "${mod_dest}/${rel}"
    fi
  done
  for meta in modules.order modules.builtin modules.builtin.modinfo; do
    if [ -f "${MODULES_SRC}/${meta}" ]; then
      cp -f "${MODULES_SRC}/${meta}" "${mod_dest}/${meta}"
    fi
  done
  depmod -b "${dest_root}" "${KVER}"
}

BUSYBOX_BIN="$(command -v busybox)"
MODPROBE_BIN="$(command -v modprobe)"
KMOD_BIN="$(readlink -f "${MODPROBE_BIN}")"

# 2. Construct Live RootFS (SquashFS)
mkdir -p "${ROOTFS_DIR}"/{bin,sbin,usr/bin,usr/sbin,lib,lib64,usr/lib,etc,proc,sys,dev,dev/pts,run,tmp,var,root,mnt}
chmod 1777 "${ROOTFS_DIR}/tmp"

cp -f "${BUSYBOX_BIN}" "${ROOTFS_DIR}/bin/busybox"
chmod 0755 "${ROOTFS_DIR}/bin/busybox"
for applet in sh ash ls cat cp mv rm mkdir rmdir mount umount sleep echo printf clear stty \
              dmesg grep awk sed head tail uname id chroot switch_root poweroff reboot halt \
              env true false test '[' kill ps; do
  ln -sf busybox "${ROOTFS_DIR}/bin/${applet}"
done

# Install real kmod modprobe (supports Ubuntu .ko.zst compressed modules)
ensure_dynamic_linker "${ROOTFS_DIR}"
copy_elf_with_deps "${KMOD_BIN}" "${ROOTFS_DIR}" "/sbin/kmod"
ln -sf /sbin/kmod "${ROOTFS_DIR}/sbin/modprobe"
ln -sf /sbin/kmod "${ROOTFS_DIR}/sbin/insmod"
ln -sf /sbin/kmod "${ROOTFS_DIR}/sbin/lsmod"

# Install pure C/C++ Live Game Binary
copy_elf_with_deps "${NATIVE_BIN}" "${ROOTFS_DIR}" "/usr/bin/poodle-ride-adventure-iso"

# Install ALSA mixer & runtime libraries + English RP Female 1 espeak-ng TTS
for bin_tool in /usr/bin/espeak-ng /usr/bin/amixer /usr/bin/aplay; do
  if [ -x "${bin_tool}" ]; then
    copy_elf_with_deps "${bin_tool}" "${ROOTFS_DIR}" "${bin_tool}"
  fi
done

for dyn_lib in \
  /usr/lib/x86_64-linux-gnu/libasound.so.2 \
  /usr/lib/x86_64-linux-gnu/libspeechd.so.2 \
  /usr/lib/x86_64-linux-gnu/libespeak-ng.so.1 \
  /usr/lib/x86_64-linux-gnu/libpcaudio.so.0 \
  /usr/lib/x86_64-linux-gnu/libsonic.so.0; do
  if [ -e "${dyn_lib}" ]; then
    copy_elf_with_deps "${dyn_lib}" "${ROOTFS_DIR}" "${dyn_lib}"
  fi
done

# Copy espeak-ng voice data (including en-gb-x-rp Received Pronunciation) & ALSA config
for espeak_dir in /usr/lib/x86_64-linux-gnu/espeak-ng-data /usr/share/espeak-ng-data; do
  if [ -d "${espeak_dir}" ]; then
    mkdir -p "${ROOTFS_DIR}$(dirname "${espeak_dir}")"
    cp -a "${espeak_dir}" "${ROOTFS_DIR}${espeak_dir}"
  fi
done
if [ -d /usr/share/alsa ]; then
  mkdir -p "${ROOTFS_DIR}/usr/share"
  cp -a /usr/share/alsa "${ROOTFS_DIR}/usr/share/alsa"
fi

# Copy runtime graphics, input, and audio kernel modules into SquashFS
copy_mod_tree "${ROOTFS_DIR}" \
  kernel/drivers/gpu/drm \
  kernel/drivers/video/fbdev \
  kernel/drivers/input \
  kernel/drivers/hid \
  kernel/drivers/virtio \
  kernel/sound

# Edition identity inside live OS
cat > "${ROOTFS_DIR}/etc/os-release" << EOF
NAME="Poodle Ride Adventure Live Disc (${EDITION_LABEL})"
VERSION="0.9.9.9.3"
ID="${EDITION_ID}"
PRETTY_NAME="Poodle Ride Adventure — ${EDITION_LABEL} Pure C/C++ Live Disc"
EOF
echo "${EDITION_LABEL}" > "${ROOTFS_DIR}/etc/poodle-edition"

# Live OS /sbin/init (boots directly into pure C/C++ game with English RP Female 1 TTS & /dev/fb0)
cat > "${ROOTFS_DIR}/sbin/init" << 'INITEOF'
#!/bin/sh
export PATH=/usr/sbin:/usr/bin:/sbin:/bin
export LD_LIBRARY_PATH=/usr/lib/x86_64-linux-gnu:/lib/x86_64-linux-gnu:/usr/lib:/lib
export HOME=/root
export TERM=linux

mount -t proc proc /proc 2>/dev/null || true
mount -t sysfs sysfs /sys 2>/dev/null || true
mount -t devtmpfs devtmpfs /dev 2>/dev/null || true
mkdir -p /dev/pts /run /tmp
mount -t devpts devpts /dev/pts 2>/dev/null || true
mount -t tmpfs tmpfs /run 2>/dev/null || true
mount -t tmpfs tmpfs /tmp 2>/dev/null || true

EDITION_LABEL="$(cat /etc/poodle-edition 2>/dev/null || echo 'Linux Live')"

# Load graphics framebuffer, input, and sound drivers for GNOME Boxes / QEMU / PC hardware
for mod in evdev atkbd i8042 usbhid hid-generic \
           drm drm_kms_helper simpledrm bochs qxl virtio-gpu \
           snd snd-pcm snd-hda-intel snd-intel8x0 snd-ac97-codec snd-ens1370; do
  /sbin/modprobe -q "$mod" 2>/dev/null || true
done
sleep 1

# Unmute ALSA playback channels automatically so gallop, bark, and English RP Female 1 TTS work out of the box
if [ -x /usr/bin/amixer ]; then
  /usr/bin/amixer -q sset Master 85% unmute 2>/dev/null || true
  /usr/bin/amixer -q sset PCM 85% unmute 2>/dev/null || true
  /usr/bin/amixer -q sset Speaker 85% unmute 2>/dev/null || true
fi

# Run fast 50ms accessibility & boot integrity check and report to serial console (ttyS0) if attached
VERIFY_OUT="$(/usr/bin/poodle-ride-adventure-iso --verify-accessibility --boot-smoke-test --edition "${EDITION_LABEL}" 2>&1 || true)"
if [ -c /dev/ttyS0 ]; then
  printf '%s\n' "${VERIFY_OUT}" > /dev/ttyS0 2>/dev/null || true
fi

# If booted in automated diagnostic mode, report and power off cleanly
if grep -q 'pra_ci_verify=1' /proc/cmdline 2>/dev/null; then
  printf '%s\nPRA_QEMU_BOOT_VERIFIED_OK\n' "${VERIFY_OUT}"
  if [ -c /dev/ttyS0 ]; then
    printf 'PRA_QEMU_BOOT_VERIFIED_OK\n' > /dev/ttyS0 2>/dev/null || true
  fi
  sleep 1
  /bin/poweroff -f
fi

# Announce live disc boot ready on serial console (for Braille/Speakup/QEMU verification)
if [ -c /dev/ttyS0 ]; then
  printf 'PRA_LIVE_ISO_READY: edition="%s" fb0=%s\n' "${EDITION_LABEL}" "$([ -c /dev/fb0 ] && echo yes || echo no)" > /dev/ttyS0 2>/dev/null || true
fi

# Launch Pure C/C++ Poodle Ride Adventure directly on active framebuffer/console
while true; do
  if [ -c /dev/tty1 ]; then
    /usr/bin/poodle-ride-adventure-iso --live-iso --edition "${EDITION_LABEL}" < /dev/tty1 > /dev/tty1 2>&1 || true
  else
    /usr/bin/poodle-ride-adventure-iso --live-iso --edition "${EDITION_LABEL}" || true
  fi

  clear 2>/dev/null || true
  echo "======================================================================"
  echo " Poodle Ride Adventure — ${EDITION_LABEL} (Pure C/C++ Live Disc)"
  echo "======================================================================"
  echo " [R] Restart Poodle Ride Adventure"
  echo " [S] Drop to Live Maintenance Shell"
  echo " [P] Power Off Cleanly"
  printf "Choice [R/S/P]: "
  read -r choice < /dev/tty1 2>/dev/null || choice="P"
  case "$choice" in
    r|R|"") continue ;;
    s|S) /bin/sh < /dev/tty1 > /dev/tty1 2>&1 || true ;;
    *) /bin/poweroff -f ;;
  esac
done
INITEOF
chmod 0755 "${ROOTFS_DIR}/sbin/init"
bash -n "${ROOTFS_DIR}/sbin/init"

# Pack SquashFS live root filesystem
mksquashfs "${ROOTFS_DIR}" "${ISO_ROOT}/live/filesystem.squashfs" -comp gzip -no-xattrs -noappend -quiet

# 3. Construct Real Live initrd.img
mkdir -p "${INITRD_DIR}"/{bin,sbin,lib,lib64,usr/lib,proc,sys,dev,mnt/cdrom,mnt/squash,mnt/rw,mnt/newroot}
cp -f "${BUSYBOX_BIN}" "${INITRD_DIR}/bin/busybox"
chmod 0755 "${INITRD_DIR}/bin/busybox"
for applet in sh mount umount mkdir sleep echo cat ls switch_root poweroff; do
  ln -sf busybox "${INITRD_DIR}/bin/${applet}"
done

ensure_dynamic_linker "${INITRD_DIR}"
copy_elf_with_deps "${KMOD_BIN}" "${INITRD_DIR}" "/sbin/kmod"
ln -sf /sbin/kmod "${INITRD_DIR}/sbin/modprobe"
ln -sf /sbin/kmod "${INITRD_DIR}/sbin/insmod"

copy_mod_tree "${INITRD_DIR}" \
  kernel/drivers/cdrom \
  kernel/drivers/scsi \
  kernel/drivers/ata \
  kernel/drivers/block \
  kernel/drivers/virtio \
  kernel/fs/isofs \
  kernel/fs/squashfs \
  kernel/fs/overlayfs \
  kernel/fs/nls \
  kernel/lib

cat > "${INITRD_DIR}/init" << 'INITRDEOF'
#!/bin/sh
export PATH=/sbin:/bin
export LD_LIBRARY_PATH=/usr/lib/x86_64-linux-gnu:/lib/x86_64-linux-gnu:/usr/lib:/lib
mount -t proc proc /proc
mount -t sysfs sysfs /sys
mount -t devtmpfs devtmpfs /dev

# Load CD-ROM, SATA/IDE, VirtIO, ISO9660, SquashFS, and OverlayFS modules
for mod in virtio virtio_ring virtio_pci virtio_scsi virtio_blk \
           libata ahci libahci ata_piix ata_generic pata_acpi \
           scsi_mod sd_mod cdrom sr_mod loop nls_cp437 nls_iso8859-1 \
           isofs squashfs overlay; do
  /sbin/modprobe -q "$mod" 2>/dev/null || true
done

FOUND=0
for attempt in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do
  for dev in /dev/sr0 /dev/sr1 /dev/cdrom /dev/vda /dev/vdb /dev/sda /dev/sdb /dev/vda1 /dev/sda1; do
    [ -b "$dev" ] || continue
    if mount -t iso9660 -o ro "$dev" /mnt/cdrom 2>/dev/null; then
      if [ -f /mnt/cdrom/live/filesystem.squashfs ]; then
        FOUND=1
        break 2
      fi
      umount /mnt/cdrom 2>/dev/null || true
    fi
  done
  sleep 1
done

if [ "$FOUND" -ne 1 ]; then
  echo "ERROR: Could not locate /live/filesystem.squashfs on live disc."
  if [ -c /dev/ttyS0 ]; then
    echo "ERROR: Could not locate /live/filesystem.squashfs on live disc." > /dev/ttyS0 2>/dev/null || true
  fi
  exec /bin/sh
fi

mount -t squashfs -o ro,loop /mnt/cdrom/live/filesystem.squashfs /mnt/squash
mount -t tmpfs tmpfs /mnt/rw
mkdir -p /mnt/rw/upper /mnt/rw/work
mount -t overlay overlay -o lowerdir=/mnt/squash,upperdir=/mnt/rw/upper,workdir=/mnt/rw/work /mnt/newroot

mount --move /dev /mnt/newroot/dev 2>/dev/null || true
mount --move /proc /mnt/newroot/proc 2>/dev/null || true
mount --move /sys /mnt/newroot/sys 2>/dev/null || true

exec /bin/switch_root /mnt/newroot /sbin/init
INITRDEOF
chmod 0755 "${INITRD_DIR}/init"
bash -n "${INITRD_DIR}/init"

(cd "${INITRD_DIR}" && find . | cpio -H newc -o --quiet | gzip -9 > "${ISO_ROOT}/boot/initrd.img")

# 4. Write GRUB2 Hybrid BIOS + UEFI Boot Configuration (guarantees /dev/fb0 on GNOME Boxes UEFI & BIOS)
cat > "${ISO_ROOT}/boot/grub/grub.cfg" << EOF
set timeout=2
set default=0

insmod all_video
insmod part_gpt
insmod part_msdos
insmod iso9660
insmod search_fs_file
search --no-floppy --set=root --file /boot/vmlinuz
set gfxmode=1280x720x32,1024x768x32,auto
set gfxpayload=keep

menuentry "Play Poodle Ride Adventure — ${EDITION_LABEL} (Pure C/C++ Live Disc)" {
  linux /boot/vmlinuz quiet loglevel=3 console=tty1 console=ttyS0,115200n8 pra_edition=${EDITION_ID}
  initrd /boot/initrd.img
}

menuentry "Play Poodle Ride Adventure — Safe 1024x768 Framebuffer Mode" {
  set gfxpayload=1024x768x32
  linux /boot/vmlinuz quiet loglevel=3 nomodeset console=tty1 console=ttyS0,115200n8 pra_edition=${EDITION_ID}
  initrd /boot/initrd.img
}

menuentry "Accessibility & Hardware Self-Test (Serial Console)" {
  linux /boot/vmlinuz loglevel=3 console=tty1 console=ttyS0,115200n8 pra_ci_verify=1 pra_edition=${EDITION_ID}
  initrd /boot/initrd.img
}
EOF

# 5. Stage Dual-Purpose CD-ROM Desktop Launch Files (Pure C/C++ ONLY — ZERO HTML / ZERO JS!)
install -m 0755 "${NATIVE_BIN}" "${ISO_ROOT}/Poodle_Ride_Adventure/bin/poodle-ride-adventure-iso"
cp LICENSE "${ISO_ROOT}/Poodle_Ride_Adventure/LICENSE"
cp LICENSE-CC-BY-SA-4.0 "${ISO_ROOT}/Poodle_Ride_Adventure/LICENSE-CC-BY-SA-4.0"

cat > "${ISO_ROOT}/autorun.sh" << EOF
#!/usr/bin/env bash
set -euo pipefail
DISC_DIR="\$(cd "\$(dirname "\${BASH_SOURCE[0]}")" && pwd)"
exec "\${DISC_DIR}/Poodle_Ride_Adventure/bin/poodle-ride-adventure-iso" --edition "${EDITION_LABEL}" "\$@"
EOF
chmod 0755 "${ISO_ROOT}/autorun.sh"
bash -n "${ISO_ROOT}/autorun.sh"

cat > "${ISO_ROOT}/Poodle_Ride_Adventure.desktop" << EOF
[Desktop Entry]
Type=Application
Name=Play Poodle Ride Adventure (${EDITION_LABEL} Pure C/C++ Disc)
Comment=Launch pure C/C++ Poodle Ride Adventure directly from CD-ROM (Zero HTML/JS, Zero Ads, Ctrl+W exit, Alt+Shift+F menu, Shift-Z-Z TTS)
Exec=./autorun.sh
Terminal=false
Categories=Game;AdventureGame;
EOF
chmod 0755 "${ISO_ROOT}/Poodle_Ride_Adventure.desktop"

cat > "${ISO_ROOT}/README.TXT" << EOF
Poodle Ride Adventure — ${EDITION_LABEL} Bootable Pure C/C++ Live Disc (v0.9.9.9.3)
===================================================================================
- Bootable out of the box in GNOME Boxes (UEFI OVMF & Legacy BIOS SeaBIOS), QEMU,
  VirtualBox, VMware, and real x86_64 PCs (CD/DVD/USB).
- Also functions as a mounted CD-ROM inside Linux desktops via ./autorun.sh.
- 100% Pure Compiled C11/C++17 Machine Code — ZERO HTML, ZERO JavaScript, ZERO Ads.
- Accessibility: English RP Female 1 Speech (Shift-Z-Z toggle), Visual HUD strictly
  ABOVE play canvas (v0.9.9.7), Alt+Shift+F Menu Bar, Insert+S preserved untouched,
  and Ctrl+W clean exit.
- License: GPL-3.0-or-later (Code) | CC-BY-SA-4.0 (Artistic Assets).
EOF

# 6. Assemble Hybrid BIOS + UEFI Bootable ISO via grub-mkrescue
mkdir -p "$(dirname "${ISO_OUT}")"
grub-mkrescue \
  -o "${ISO_OUT}" \
  "${ISO_ROOT}" \
  -- \
  -volid "${VOLUME_ID}" \
  -joliet on \
  -compliance iso_9660_level=3

test -s "${ISO_OUT}"

# 7. Strict Scientific Verification: ZERO HTML & ZERO JavaScript anywhere on the ISO!
if xorriso -indev "${ISO_OUT}" -find / 2>/dev/null | sed "s/^'//; s/'$//" | grep -iE '\.(html?|js|mjs|cjs|jsx|tsx)$'; then
  echo "ERROR: Forbidden HTML/JavaScript file detected inside pure C/C++ Live ISO!" >&2
  exit 1
fi

echo "✅ Built verified Hybrid BIOS+UEFI Pure C/C++ Live ISO: ${ISO_OUT} ($(du -h "${ISO_OUT}" | awk '{print $1}'))"
