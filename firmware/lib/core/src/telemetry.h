// SPDX-License-Identifier: MIT
// Telemetry line for the optional dashboard (docs/TELEMETRY.md). Integers only, no float printf.
// $EBK,1,<ms>,<state>,<fault>,<speed_dkmh>,<pack_cv>,<batt_ca>,<level>,<motor_ca>,<solar_dv>,<solar_w>*HH\n
#pragma once
#include <stddef.h>
#include <stdint.h>

struct Telemetry {
  uint32_t ms;
  uint8_t state;      // State enum value
  uint8_t fault;      // Fault enum value
  float speedKmh;
  float packV;
  float batteryA;
  uint8_t level;
  float motorA;
  float solarV;       // MPPT output voltage (charge sense); 0 if not fitted
  int32_t solarW;     // -1 = not measured
};

uint8_t nmeaChecksum(const char* s, size_t len);  // XOR of bytes
// Returns length written (excluding NUL), 0 if out is too small.
size_t formatTelemetry(const Telemetry& t, char* out, size_t outSize);
