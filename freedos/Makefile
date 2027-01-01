# @license SPDX-License-Identifier: GPL-3.0-or-later
# Poodle Ride Adventure — Official FreeDOS Native Build Makefile
# Supports:
#   - 32-bit DPMI (DJGPP): PRA.EXE & Poodle_Ride_Adventure.exe (with DOSLFN + CWSDPMI)
#   - 16-bit Real Mode (ia16-elf-gcc / Open Watcom): PRA16.EXE (1.44 MB Floppy Target)
#   - Host POSIX Verification (gcc): pra-dos-host (CI --self-test & --verify)

CC ?= gcc
CC_HOST ?= $(CC)
CC_DJGPP ?= i586-pc-msdosdjgpp-gcc
CC_IA16 ?= ia16-elf-gcc
CFLAGS ?= -O2 -Wall -Wextra -std=c11
BUILD_DIR ?= build
TARGET ?= $(BUILD_DIR)/pra-dos-host

.PHONY: all host-test verify djgpp ia16 clean

all: $(TARGET)

$(BUILD_DIR):
	mkdir -p $(BUILD_DIR)

$(TARGET): src/pra_dos_launcher.c | $(BUILD_DIR)
	$(CC_HOST) $(CFLAGS) src/pra_dos_launcher.c -o $@

host-test: $(TARGET)
	./$(TARGET) --self-test

verify: $(TARGET)
	./$(TARGET) --verify --payload-dir ../dist-offline

djgpp: src/pra_dos_launcher.c
	mkdir -p $(BUILD_DIR)/freedos
	$(CC_DJGPP) -O2 -Wall -Wextra -std=c11 src/pra_dos_launcher.c -o $(BUILD_DIR)/freedos/PRA.EXE
	cp $(BUILD_DIR)/freedos/PRA.EXE $(BUILD_DIR)/freedos/Poodle_Ride_Adventure.exe

ia16: src/pra_dos_launcher.c
	mkdir -p $(BUILD_DIR)/floppy
	$(CC_IA16) -Os -mcmodel=small src/pra_dos_launcher.c -o $(BUILD_DIR)/floppy/PRA16.EXE

clean:
	rm -rf $(BUILD_DIR)
