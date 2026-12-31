# @license SPDX-License-Identifier: GPL-3.0-or-later
# Poodle Ride Adventure - Native Linux Mint (MATE & LMDE) Build Makefile

CC ?= gcc
CXX ?= g++
CFLAGS ?= -O2 -Wall -Wextra -std=c11
CXXFLAGS ?= -O2 -Wall -Wextra -std=c++17
LDFLAGS ?= -static-libstdc++ -static-libgcc -pthread

BUILD_DIR ?= build
TARGET ?= $(BUILD_DIR)/poodle-ride-adventure

.PHONY: all clean verify

all: $(TARGET)

$(BUILD_DIR):
	mkdir -p $(BUILD_DIR)

$(BUILD_DIR)/pra_compute_core.o: src/pra_compute_core.c src/pra_compute_core.h | $(BUILD_DIR)
	$(CC) $(CFLAGS) -c src/pra_compute_core.c -o $@

$(BUILD_DIR)/pra_linux_launcher.o: src/pra_linux_launcher.cpp src/pra_compute_core.h | $(BUILD_DIR)
	$(CXX) $(CXXFLAGS) -c src/pra_linux_launcher.cpp -o $@

$(TARGET): $(BUILD_DIR)/pra_compute_core.o $(BUILD_DIR)/pra_linux_launcher.o
	$(CXX) $(CXXFLAGS) $^ -o $@ $(LDFLAGS)

verify: $(TARGET)
	$(TARGET) --verify --payload-dir ../dist-offline

clean:
	rm -rf $(BUILD_DIR)
