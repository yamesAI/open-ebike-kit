// SPDX-License-Identifier: MIT
// Run/charge state machine. Pure C++, no Arduino. Output is the MOTOR current
// command sent to the VESC (COMM_SET_CURRENT) and whether the solar charge path
// may be enabled. BATTERY current is capped by the VESC "Battery current max"
// setting and, as a second layer, by derating the motor command here.
#pragma once
#include <stdint.h>

enum State { ST_OFF, ST_IDLE, ST_RUN, ST_CHARGE, ST_FAULT };
enum Fault { F_NONE, F_OVERVOLT, F_UNDERVOLT, F_COMMS, F_SENSOR, F_VESC, F_OVERTEMP, F_OVERCURRENT };

struct Config {
  float vMax;               // 13S full: 54.6 V
  float vMin;               // ~3.0 V/cell: 39.0 V
  float vTol;               // measurement tolerance above vMax before fault
  float maxMotorCurrent;    // A, motor (phase) current command at top assist level
  float batteryCurrentLimit;// A, battery current cap: 250 W / 54.6 V = 4.58 A
  float batteryCurrentFault;// A, battery current above this latches FAULT
  float fetDerateC;         // FET temp: derate linearly from here...
  float fetCutoffC;         // ...to a latched FAULT here
  float motorDerateC;
  float motorCutoffC;
  bool ignoreMotorTemp;  // true when the hub has no motor temp sensor
  float rampAmpsPerS;       // ramp up only; cut-offs are immediate
  float minCadenceRpm;      // below this = not pedalling
  float taperStartKmh;      // assist reduces linearly from here...
  float speedLimitKmh;      // ...to zero here (EU EPAC reference 25 km/h)
  uint32_t commsTimeoutMs;
  uint8_t levels;           // assist levels 0..levels
};

Config defaultConfig();

struct Inputs {
  bool powerOn;
  bool brake;               // any brake lever switch
  bool chargerPresent;      // MPPT / charger input detected
  float packVoltage;        // V, from VESC COMM_GET_VALUES
  float batteryCurrent;     // A, VESC input (battery) current
  float tempFet;            // C
  float tempMotor;          // C
  uint8_t vescFault;        // VESC fault code, 0 = none
  float cadenceRpm;
  float speedKmh;           // may be negative (erpm sign); magnitude is used
  uint8_t assistLevel;
  uint32_t msSinceValues;   // time since last valid VESC values packet
};

struct Outputs {
  State state;
  Fault fault;
  float motorCurrent;       // A, motor current command, 0..maxMotorCurrent (no regen in v1)
  bool chargeEnable;
};

class Controller {
 public:
  explicit Controller(const Config& c) : cfg_(c), state_(ST_OFF), fault_(F_NONE), current_(0) {}
  Outputs step(const Inputs& in, uint32_t dtMs);
  State state() const { return state_; }
 private:
  Outputs out(bool chargeEnable);
  Outputs trip(Fault f);
  Config cfg_;
  State state_;
  Fault fault_;
  float current_;
};

const char* stateName(State s);
const char* faultName(Fault f);
