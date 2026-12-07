// SPDX-License-Identifier: MIT
// Software model of the hardware watchdog. Pet only from a healthy main-loop tick.
// The firmware also starts the board's hardware WDT (ESP32 esp_task_wdt, Pico rp2040.wdt_*).
#pragma once
#include <stdint.h>

class Watchdog {
 public:
  explicit Watchdog(uint32_t timeoutMs)
      : timeoutMs_(timeoutMs), lastPet_(0), started_(false) {}
  void begin(uint32_t nowMs) { lastPet_ = nowMs; started_ = true; }
  void pet(uint32_t nowMs) { if (started_) lastPet_ = nowMs; }
  bool expired(uint32_t nowMs) const {
    return started_ && (nowMs - lastPet_ > timeoutMs_);
  }
  bool started() const { return started_; }
  uint32_t timeoutMs() const { return timeoutMs_; }
 private:
  uint32_t timeoutMs_;
  uint32_t lastPet_;
  bool started_;
};
