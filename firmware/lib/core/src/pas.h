// SPDX-License-Identifier: MIT
// Cadence PAS. All filtering lives here so the ISR and the 50 ms loop stay testable.
//
// onEdge() is ISR-safe (integers only):
//   - edges closer than debounceMs (20 ms) to the last accepted edge are ignored (bounce)
//   - any accepted edge whose period is outside [minPeriod, maxPeriod] resets the streak
//   - assist (a non-zero rpm) needs needValid consecutive in-window periods
//   - rpm() is 0 if no accepted edge has arrived within maxPeriod (pedalling stopped)
// minPeriod is set from maxCadenceRpm (default 200 rpm). At 8 magnets that is 38 ms.
#pragma once
#include <stdint.h>

class Pas {
 public:
  explicit Pas(uint8_t magnets, uint32_t maxPeriodMs = 500, uint16_t maxCadenceRpm = 200,
               uint8_t needValid = 3, uint32_t debounceMs = 20)
      : magnets_(magnets),
        maxPeriodMs_(maxPeriodMs),
        debounceMs_(debounceMs),
        needValid_(needValid),
        minPeriodMs_(0),
        last_(0),
        interval_(0),
        valid_(0),
        have_(false) {
    uint32_t den = (uint32_t)maxCadenceRpm * magnets;
    minPeriodMs_ = den ? (60000u + den - 1u) / den : maxPeriodMs;  // ceil
    if (minPeriodMs_ <= debounceMs_) minPeriodMs_ = debounceMs_ + 1;
  }

  // Call from the PAS ISR on every falling edge. Returns true if the edge was accepted.
  bool onEdge(uint32_t nowMs) {
    if (have_) {
      uint32_t d = nowMs - last_;
      if (d < debounceMs_) return false;          // bounce / EMI: ignore, do not reset
      last_ = nowMs;
      if (d < minPeriodMs_ || d > maxPeriodMs_) {  // out of cadence window: start over
        valid_ = 0;
        interval_ = 0;
        return true;
      }
      interval_ = d;
      if (valid_ < 255) valid_ = (uint8_t)(valid_ + 1);
      return true;
    }
    last_ = nowMs;
    have_ = true;
    valid_ = 0;
    interval_ = 0;
    return true;
  }

  // Snapshot of ISR-shared fields. Call under noInterrupts()/interrupts() from the loop
  // (or an equivalent critical section), then compute rpm with rpmFrom.
  struct View {
    uint32_t last;
    uint32_t interval;
    uint8_t valid;
    bool have;
  };
  View view() const {
    View v;
    v.last = last_;
    v.interval = interval_;
    v.valid = valid_;
    v.have = have_;
    return v;
  }
  float rpmFrom(const View& v, uint32_t nowMs) const {
    if (!v.have || v.valid < needValid_ || v.interval == 0) return 0.0f;
    if (nowMs - v.last > maxPeriodMs_) return 0.0f;
    return 60000.0f / ((float)v.interval * magnets_);
  }
  // Convenience for tests (no ISR on the host). Firmware must use view()+rpmFrom under a lock.
  float rpm(uint32_t nowMs) const { return rpmFrom(view(), nowMs); }

  uint32_t minPeriodMs() const { return minPeriodMs_; }
  uint32_t maxPeriodMs() const { return maxPeriodMs_; }
  uint8_t needValid() const { return needValid_; }
  uint8_t validCount() const { return valid_; }

 private:
  uint8_t magnets_;
  uint32_t maxPeriodMs_;
  uint32_t debounceMs_;
  uint8_t needValid_;
  uint32_t minPeriodMs_;
  volatile uint32_t last_;
  volatile uint32_t interval_;
  volatile uint8_t valid_;
  volatile bool have_;
};
