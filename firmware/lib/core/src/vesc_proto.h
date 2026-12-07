// SPDX-License-Identifier: MIT
// VESC UART packet framing (short packets): 0x02 len payload crc16_hi crc16_lo 0x03
// Written from the public packet format; no VESC code is included. Verify against
// the firmware version on your controller.
#pragma once
#include <stddef.h>
#include <stdint.h>

namespace vesc {

const uint8_t COMM_GET_VALUES = 4;
const uint8_t COMM_SET_CURRENT = 6;
const size_t MAX_PAYLOAD = 255;

uint16_t crc16(const uint8_t* data, size_t len);  // CRC-16/XMODEM (poly 0x1021, init 0)

// Each returns bytes written to out (0 if out_size is too small).
size_t frame(const uint8_t* payload, size_t len, uint8_t* out, size_t out_size);
// Clamped to [0, maxAmps]; non-finite input sends 0 A.
size_t packSetCurrent(float amps, float maxAmps, uint8_t* out, size_t out_size);
size_t packGetValues(uint8_t* out, size_t out_size);

struct Values {
  float tempFet;      // C
  float tempMotor;    // C
  float motorCurrent; // A
  float inputCurrent; // A
  float duty;         // 0..1
  int32_t rpm;        // electrical rpm
  float vIn;          // V
  uint8_t fault;
};

// payload starts with the COMM_GET_VALUES byte. Returns false if too short or wrong id.
bool parseValues(const uint8_t* payload, size_t len, Values& v);

// Byte-at-a-time decoder. feed() returns true when a CRC-valid payload is ready.
class Decoder {
 public:
  Decoder() : state_(0), len_(0), idx_(0), crc_(0) {}
  bool feed(uint8_t b);
  const uint8_t* payload() const { return buf_; }
  size_t length() const { return len_; }
  void reset() { state_ = 0; idx_ = 0; }
 private:
  int state_;
  size_t len_;
  size_t idx_;
  uint16_t crc_;
  uint8_t buf_[MAX_PAYLOAD];
};

}  // namespace vesc
