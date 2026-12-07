// SPDX-License-Identifier: MIT
// Cadence PAS: converts magnet pulse times to crank rpm.
#pragma once
#include <stdint.h>

class Pas {
 public:
  Pas(uint8_t magnets, uint32_t timeoutMs) : magnets_(magnets), timeoutMs_(timeoutMs), last_(0), interval_(0), have_(false) {}
  void pulse(uint32_t nowMs) {
    if (have_) interval_ = nowMs - last_;
    last_ = nowMs;
    have_ = true;
  }
  // 0 when no pulse within timeoutMs (pedalling stopped) or fewer than two pulses.
  float rpm(uint32_t nowMs) const {
    if (!have_ || interval_ == 0 || nowMs - last_ > timeoutMs_) return 0.0f;
    return 60000.0f / ((float)interval_ * magnets_);
  }
 private:
  uint8_t magnets_;
  uint32_t timeoutMs_;
  uint32_t last_;
  uint32_t interval_;
  bool have_;
};
