# @license SPDX-License-Identifier: GPL-3.0-or-later
# Poodle Ride Adventure — Pure C11/C++17 Native Linux Mint / LMDE / Debian (.deb) Makefile
# Zero HTML, Zero JavaScript, Zero CSS. Uses dynamic dlopen() bindings for GTK3/ATK/Cairo/ALSA/SpeechD
# so both amd64 (x86_64) and arm64 (aarch64) compile cleanly with zero multiarch dev-package conflicts.

ARCH ?= host
BUILD_DIR ?= build

ifeq ($(ARCH),arm64)
  CC := aarch64-linux-gnu-gcc
  CXX := aarch64-linux-gnu-g++
  TARGET := $(BUILD_DIR)/poodle-ride-adventure-deb-arm64
else ifeq ($(ARCH),aarch64)
  CC := aarch64-linux-gnu-gcc
  CXX := aarch64-linux-gnu-g++
  TARGET := $(BUILD_DIR)/poodle-ride-adventure-deb-arm64
else ifeq ($(ARCH),amd64)
  CC ?= gcc
  CXX ?= g++
  TARGET := $(BUILD_DIR)/poodle-ride-adventure-deb-x86_64
else ifeq ($(ARCH),x86_64)
  CC ?= gcc
  CXX ?= g++
  TARGET := $(BUILD_DIR)/poodle-ride-adventure-deb-x86_64
else
  CC ?= gcc
  CXX ?= g++
  TARGET := $(BUILD_DIR)/poodle-ride-adventure-deb
endif

CFLAGS ?= -O2 -Wall -Wextra -std=c11 -I../src -I../iso_engine/src
CXXFLAGS ?= -O2 -Wall -Wextra -std=c++17 -I../src -I../iso_engine/src
LDFLAGS ?= -static-libstdc++ -static-libgcc -pthread -ldl -lm

.PHONY: all clean selftest verify-accessibility

all: $(TARGET)

$(BUILD_DIR):
	mkdir -p $(BUILD_DIR)

$(BUILD_DIR)/pra_compute_core_$(ARCH).o: ../src/pra_compute_core.c ../src/pra_compute_core.h | $(BUILD_DIR)
	$(CC) $(CFLAGS) -c ../src/pra_compute_core.c -o $@

$(BUILD_DIR)/pra_deb_main_$(ARCH).o: src/pra_deb_main.cpp src/pra_gtk3_loader.h src/pra_deb_catalog.h \
		../src/pra_compute_core.h ../src/pra_speech_bridge.h \
		../iso_engine/src/pra_iso_world.h ../iso_engine/src/pra_iso_audio.h ../iso_engine/src/pra_iso_renderer.h | $(BUILD_DIR)
	$(CXX) $(CXXFLAGS) -c src/pra_deb_main.cpp -o $@

$(TARGET): $(BUILD_DIR)/pra_compute_core_$(ARCH).o $(BUILD_DIR)/pra_deb_main_$(ARCH).o
	$(CXX) $(CXXFLAGS) $^ -o $@ $(LDFLAGS)

selftest: $(TARGET)
	./$(TARGET) --selftest

verify-accessibility: $(TARGET)
	./$(TARGET) --verify-accessibility

clean:
	rm -rf $(BUILD_DIR)
