# @license SPDX-License-Identifier: GPL-3.0-or-later
# Poodle Ride Adventure — Pure C11/C++17 Native Live ISO Engine Makefile
# Compiles a standalone zero-HTML, zero-JavaScript, zero-browser x86_64/ARM64
# native game executable linked to linux/src/pra_compute_core.c.

ARCH ?= x86_64
BUILD_DIR ?= build

ifeq ($(ARCH),arm64)
  CC := aarch64-linux-gnu-gcc
  CXX := aarch64-linux-gnu-g++
  TARGET := $(BUILD_DIR)/poodle-ride-adventure-iso-arm64
else ifeq ($(ARCH),aarch64)
  CC := aarch64-linux-gnu-gcc
  CXX := aarch64-linux-gnu-g++
  TARGET := $(BUILD_DIR)/poodle-ride-adventure-iso-arm64
else
  CC ?= gcc
  CXX ?= g++
  TARGET := $(BUILD_DIR)/poodle-ride-adventure-iso-x86_64
endif

CFLAGS ?= -O2 -Wall -Wextra -std=c11 -I../src
CXXFLAGS ?= -O2 -Wall -Wextra -std=c++17 -I../src -Isrc
LDFLAGS ?= -static-libstdc++ -static-libgcc -pthread -ldl -lm

.PHONY: all clean selftest verify-accessibility

all: $(TARGET)

$(BUILD_DIR):
	mkdir -p $(BUILD_DIR)

$(BUILD_DIR)/pra_compute_core_$(ARCH).o: ../src/pra_compute_core.c ../src/pra_compute_core.h | $(BUILD_DIR)
	$(CC) $(CFLAGS) -c ../src/pra_compute_core.c -o $@

$(BUILD_DIR)/pra_iso_main_$(ARCH).o: src/pra_iso_main.cpp src/pra_iso_font8x16.h src/pra_iso_audio.h src/pra_iso_world.h src/pra_iso_renderer.h ../src/pra_compute_core.h ../src/pra_speech_bridge.h | $(BUILD_DIR)
	$(CXX) $(CXXFLAGS) -c src/pra_iso_main.cpp -o $@

$(TARGET): $(BUILD_DIR)/pra_compute_core_$(ARCH).o $(BUILD_DIR)/pra_iso_main_$(ARCH).o
	$(CXX) $(CXXFLAGS) $^ -o $@ $(LDFLAGS)

selftest: $(TARGET)
	./$(TARGET) --selftest

verify-accessibility: $(TARGET)
	./$(TARGET) --verify-accessibility --boot-smoke-test

clean:
	rm -rf $(BUILD_DIR)
