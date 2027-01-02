# @license SPDX-License-Identifier: GPL-3.0-or-later
# Poodle Ride Adventure — Nintendo 64 (EverDrive 64) Official libdragon Makefile

BUILD_DIR = build
FS_DIR = filesystem
WAV_SRC_DIR = assets_wav
include $(N64_INST)/include/n64.mk

N64_ROM_TITLE = "POODLE RIDE ADV"
N64_CFLAGS += -O2 -Wall -Wextra

AUDIOCONV64 := $(if $(N64_AUDIOCONV),$(N64_AUDIOCONV),$(N64_INST)/bin/audioconv64)
WAV_SRCS := $(wildcard $(WAV_SRC_DIR)/*.wav)
WAV64_FILES := $(patsubst $(WAV_SRC_DIR)/%.wav,$(FS_DIR)/%.wav64,$(WAV_SRCS))

all: Poodle_Ride_Adventure_N64.z64

$(FS_DIR):
	mkdir -p $(FS_DIR)

$(BUILD_DIR):
	mkdir -p $(BUILD_DIR)

$(FS_DIR)/%.wav64: $(WAV_SRC_DIR)/%.wav | $(FS_DIR)
	@echo "    [AUDIO] $@"
	$(AUDIOCONV64) --wav-compress 0 -o $(FS_DIR) $<

$(BUILD_DIR)/Poodle_Ride_Adventure_N64.dfs: $(WAV64_FILES) | $(BUILD_DIR)
$(BUILD_DIR)/Poodle_Ride_Adventure_N64.elf: $(BUILD_DIR)/main.o

Poodle_Ride_Adventure_N64.z64: N64_ROM_TITLE = "POODLE RIDE ADV"
Poodle_Ride_Adventure_N64.z64: $(BUILD_DIR)/Poodle_Ride_Adventure_N64.dfs

clean:
	rm -rf $(BUILD_DIR) $(FS_DIR) Poodle_Ride_Adventure_N64.z64

.PHONY: all clean
