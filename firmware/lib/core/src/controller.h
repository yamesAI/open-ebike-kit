// SPDX-License-Identifier: MIT
// Run/charge state machine. Pure C++, no Arduino. Output is the motor current
// command sent to the VESC and whether the solar charge path may be enabled.
#pragma once
#include <stdint.h>

enum State { ST_OFF, ST_IDLE, ST_RUN, ST_CHARGE, ST_FAULT };
enum Fault { F_NONE, F_OVERVOLT, F_UNDERVOLT, F_COMMS };

struct Config {
  float vMax;            // 13S full: 54.6 V
  float vMin;            // ~3.0 V/cell: 39.0 V
  float vTol;            // measurement tolerance above vMax before fault
  float maxCurrent;      // A at assist level 5 (set for ~250 W; see docs/VESC-CONFIG.md)
  float rampAmpsPerS;    // ramp up only; cut-offs are immediate
  float minCadenceRpm;   // below this = not pedalling
  float taperStartKmh;   // assist reduces linearly from here...
  float speedLimitKmh;   // ...to zero here (EU EPAC reference 25 km/h)
  uint32_t commsTimeoutMs;
  uint8_t levels;        // assist levels 0..levels
};

Config defaultConfig();

struct Inputs {
  bool powerOn;
  bool brake;            // any brake lever switch
  bool chargerPresent;   // MPPT / charger input detected
  float packVoltage;     // V, from VESC COMM_GET_VALUES
  float cadenceRpm;
  float speedKmh;
  uint8_t assistLevel;
  uint32_t msSinceValues;  // time since last valid VESC values packet
};

struct Outputs {
  State state;
  Fault fault;
  float motorCurrent;    // A, never negative (no regen in v1)
  bool chargeEnable;
};

class Controller {
 public:
  explicit Controller(const Config& c) : cfg_(c), state_(ST_OFF), fault_(F_NONE), current_(0) {}
  Outputs step(const Inputs& in, uint32_t dtMs);
  State state() const { return state_; }
 private:
  Outputs out(bool chargeEnable);
  Config cfg_;
  State state_;
  Fault fault_;
  float current_;
};

const char* stateName(State s);
