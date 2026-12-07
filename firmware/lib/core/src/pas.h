// SPDX-License-Identifier: MIT
// Cadence PAS: converts magnet pulse times to crank rpm.
// Pulses closer than minIntervalMs are rejected as bounce/EMI (20 ms at 8 magnets
// = 375 rpm, far above any real cadence).
#pragma once
#include <stdint.h>

class Pas {
 public:
  Pas(uint8_t magnets, uint32_t timeoutMs, uint32_t minIntervalMs = 20)
      : magnets_(magnets), timeoutMs_(timeoutMs), minIntervalMs_(minIntervalMs), last_(0), interval_(0), have_(false) {}
  void pulse(uint32_t nowMs) {
    if (have_) {
      uint32_t d = nowMs - last_;
      if (d < minIntervalMs_) return;   // bounce: ignore, keep the last good pulse
      interval_ = d;
    }
    last_ = nowMs;
    have_ = true;
  }
  // 0 when no pulse within timeoutMs (pedalling stopped) or fewer than two valid pulses.
  float rpm(uint32_t nowMs) const {
    if (!have_ || interval_ == 0 || nowMs - last_ > timeoutMs_ || interval_ > timeoutMs_) return 0.0f;
    return 60000.0f / ((float)interval_ * magnets_);
  }
 private:
  uint8_t magnets_;
  uint32_t timeoutMs_;
  uint32_t minIntervalMs_;
  uint32_t last_;
  uint32_t interval_;
  bool have_;
};
