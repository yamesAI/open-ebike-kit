// SPDX-License-Identifier: MIT
#include "vesc_proto.h"
#include <math.h>

namespace vesc {

uint16_t crc16(const uint8_t* data, size_t len) {
  uint16_t crc = 0;
  for (size_t i = 0; i < len; ++i) {
    crc ^= (uint16_t)data[i] << 8;
    for (int b = 0; b < 8; ++b)
      crc = (crc & 0x8000) ? (uint16_t)((crc << 1) ^ 0x1021) : (uint16_t)(crc << 1);
  }
  return crc;
}

size_t frame(const uint8_t* payload, size_t len, uint8_t* out, size_t out_size) {
  if (len == 0 || len > MAX_PAYLOAD || out_size < len + 5) return 0;
  out[0] = 0x02;
  out[1] = (uint8_t)len;
  for (size_t i = 0; i < len; ++i) out[2 + i] = payload[i];
  uint16_t c = crc16(payload, len);
  out[2 + len] = (uint8_t)(c >> 8);
  out[3 + len] = (uint8_t)(c & 0xFF);
  out[4 + len] = 0x03;
  return len + 5;
}

size_t packSetCurrent(float amps, float maxAmps, uint8_t* out, size_t out_size) {
  if (isnan(amps) || isinf(amps) || amps < 0) amps = 0;
  if (!(maxAmps > 0)) maxAmps = 0;
  if (amps > maxAmps) amps = maxAmps;
  float scaled = amps * 1000.0f;
  int32_t ma = (int32_t)(scaled >= 0 ? scaled + 0.5f : scaled - 0.5f);
  uint8_t p[5] = {COMM_SET_CURRENT, (uint8_t)(ma >> 24), (uint8_t)(ma >> 16),
                  (uint8_t)(ma >> 8), (uint8_t)ma};
  return frame(p, 5, out, out_size);
}

size_t packGetValues(uint8_t* out, size_t out_size) {
  uint8_t p[1] = {COMM_GET_VALUES};
  return frame(p, 1, out, out_size);
}

static int16_t rd16(const uint8_t* p) { return (int16_t)(((uint16_t)p[0] << 8) | p[1]); }
static int32_t rd32(const uint8_t* p) {
  return (int32_t)(((uint32_t)p[0] << 24) | ((uint32_t)p[1] << 16) | ((uint32_t)p[2] << 8) | p[3]);
}

bool parseValues(const uint8_t* payload, size_t len, Values& v) {
  if (len < 54 || payload[0] != COMM_GET_VALUES) return false;
  const uint8_t* p = payload + 1;
  v.tempFet = rd16(p) / 10.0f;        p += 2;
  v.tempMotor = rd16(p) / 10.0f;      p += 2;
  v.motorCurrent = rd32(p) / 100.0f;  p += 4;
  v.inputCurrent = rd32(p) / 100.0f;  p += 4;
  p += 8;                             // id, iq
  v.duty = rd16(p) / 1000.0f;         p += 2;
  v.rpm = rd32(p);                    p += 4;
  v.vIn = rd16(p) / 10.0f;            p += 2;
  p += 24;                            // Ah, Ah charged, Wh, Wh charged, tacho, tacho abs
  v.fault = *p;
  return true;
}

bool Decoder::feed(uint8_t b) {
  switch (state_) {
    case 0:
      if (b == 0x02) state_ = 1;
      return false;
    case 1:
      if (b == 0) { state_ = 0; return false; }
      len_ = b; idx_ = 0; state_ = 2;
      return false;
    case 2:
      buf_[idx_++] = b;
      if (idx_ == len_) state_ = 3;
      return false;
    case 3:
      crc_ = (uint16_t)b << 8; state_ = 4;
      return false;
    case 4:
      crc_ |= b; state_ = 5;
      return false;
    default:
      state_ = 0;
      return b == 0x03 && crc_ == crc16(buf_, len_);
  }
}

}  // namespace vesc
