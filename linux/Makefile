# @license SPDX-License-Identifier: GPL-3.0-or-later
# Poodle Ride Adventure — Official Native Linux (x86_64 & ARM64) Build Makefile
# Supports:
#   - Default host build: make -C linux -> build/poodle-ride-adventure
#   - Canonical x86_64:   make -C linux ARCH=amd64 all (or ARCH=x86_64) -> build/poodle-ride-adventure-x86_64
#   - Cross-compile ARM64: make -C linux ARCH=arm64 all -> build/poodle-ride-adventure-arm64

ARCH ?= host
BUILD_DIR ?= build

ifeq ($(ARCH),arm64)
  CC := aarch64-linux-gnu-gcc
  CXX := aarch64-linux-gnu-g++
  TARGET := $(BUILD_DIR)/poodle-ride-adventure-arm64
else ifeq ($(ARCH),aarch64)
  CC := aarch64-linux-gnu-gcc
  CXX := aarch64-linux-gnu-g++
  TARGET := $(BUILD_DIR)/poodle-ride-adventure-arm64
else ifeq ($(ARCH),amd64)
  CC ?= gcc
  CXX ?= g++
  TARGET := $(BUILD_DIR)/poodle-ride-adventure-x86_64
else ifeq ($(ARCH),x86_64)
  CC ?= gcc
  CXX ?= g++
  TARGET := $(BUILD_DIR)/poodle-ride-adventure-x86_64
else
  CC ?= gcc
  CXX ?= g++
  TARGET := $(BUILD_DIR)/poodle-ride-adventure
endif

CFLAGS ?= -O2 -Wall -Wextra -std=c11
CXXFLAGS ?= -O2 -Wall -Wextra -std=c++17
LDFLAGS ?= -static-libstdc++ -static-libgcc -pthread -ldl -lm

.PHONY: all clean verify selftest

all: $(TARGET)

$(BUILD_DIR):
	mkdir -p $(BUILD_DIR)

$(BUILD_DIR)/pra_compute_core_$(ARCH).o: src/pra_compute_core.c src/pra_compute_core.h | $(BUILD_DIR)
	$(CC) $(CFLAGS) -c src/pra_compute_core.c -o $@

$(BUILD_DIR)/pra_linux_launcher_$(ARCH).o: src/pra_linux_launcher.cpp src/pra_compute_core.h src/pra_hardware_guard.h src/pra_speech_bridge.h | $(BUILD_DIR)
	$(CXX) $(CXXFLAGS) -c src/pra_linux_launcher.cpp -o $@

$(TARGET): $(BUILD_DIR)/pra_compute_core_$(ARCH).o $(BUILD_DIR)/pra_linux_launcher_$(ARCH).o
	$(CXX) $(CXXFLAGS) $^ -o $@ $(LDFLAGS)

selftest: $(TARGET)
	./$(TARGET) --selftest

verify: $(TARGET)
	./$(TARGET) --verify --selftest --payload-dir ../dist-offline

clean:
	rm -rf $(BUILD_DIR)
