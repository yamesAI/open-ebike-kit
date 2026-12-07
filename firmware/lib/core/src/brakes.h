// SPDX-License-Identifier: MIT
// Fail-safe normally-closed brake inputs (wired to GPIOs with INPUT_PULLUP).
// Closed to GND (pin reads LOW)  = lever released, not braking.
// Open or unplugged (pin reads HIGH) = braking, motor current must be 0 A.
#pragma once

inline bool brakeActiveNc(bool leftOpen, bool rightOpen) {
  return leftOpen || rightOpen;
}
