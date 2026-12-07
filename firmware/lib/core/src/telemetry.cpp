// SPDX-License-Identifier: MIT
#include "telemetry.h"
#include <math.h>
#include <stdio.h>

uint8_t nmeaChecksum(const char* s, size_t len) {
  uint8_t c = 0;
  for (size_t i = 0; i < len; ++i) c ^= (uint8_t)s[i];
  return c;
}

static long scaled(float x, float k) {
  if (isnan(x) || isinf(x)) return 0;
  float v = x * k;
  return (long)(v >= 0 ? v + 0.5f : v - 0.5f);
}

size_t formatTelemetry(const Telemetry& t, char* out, size_t outSize) {
  char body[112];
  int n = snprintf(body, sizeof body, "EBK,1,%lu,%u,%u,%ld,%ld,%ld,%u,%ld,%ld,%ld",
                   (unsigned long)t.ms, (unsigned)t.state, (unsigned)t.fault,
                   scaled(fabsf(t.speedKmh), 10), scaled(t.packV, 100), scaled(t.batteryA, 100),
                   (unsigned)t.level, scaled(t.motorA, 100), scaled(t.solarV, 10), (long)t.solarW);
  if (n <= 0 || (size_t)n >= sizeof body) return 0;
  int m = snprintf(out, outSize, "$%s*%02X\n", body, nmeaChecksum(body, (size_t)n));
  if (m <= 0 || (size_t)m >= outSize) return 0;
  return (size_t)m;
}
