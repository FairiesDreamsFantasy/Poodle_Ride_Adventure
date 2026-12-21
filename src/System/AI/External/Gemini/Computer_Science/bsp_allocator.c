/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <stdint.h>
#include <stddef.h>

typedef struct {
  uint8_t* buffer;
  size_t capacity;
  size_t offset;
} PraArenaBumpAllocator;

void pra_arena_init(PraArenaBumpAllocator* alloc, uint8_t* backing, size_t capacity) {
  alloc->buffer = backing;
  alloc->capacity = capacity;
  alloc->offset = 0;
}

float* pra_arena_alloc_f32(PraArenaBumpAllocator* alloc, size_t count) {
  size_t aligned = (alloc->offset + 3u) & ~((size_t)3u);
  size_t bytes = count * sizeof(float);
  if (aligned + bytes > alloc->capacity) return NULL;
  float* ptr = (float*)(alloc->buffer + aligned);
  alloc->offset = aligned + bytes;
  return ptr;
}

uint32_t pra_crc32_ieee(const uint8_t* data, size_t len) {
  uint32_t crc = 0xFFFFFFFFu;
  for (size_t i = 0; i < len; ++i) {
    crc ^= data[i];
    for (int bit = 0; bit < 8; ++bit) {
      crc = (crc >> 1) ^ ((crc & 1u) ? 0xEDB88320u : 0u);
    }
  }
  return ~crc;
}
