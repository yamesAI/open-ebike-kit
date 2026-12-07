// SPDX-License-Identifier: MIT
#include "controller.h"
#include <math.h>

Config defaultConfig() {
  Config c;
  c.vMax = 54.6f;
  c.vMin = 39.0f;
  c.vTol = 0.3f;
  c.maxMotorCurrent = 6.0f;          // starting point; confirm on hardware
  c.batteryCurrentLimit = 250.0f / 54.6f;  // 4.58 A: <= 250 W even at full pack voltage
  c.batteryCurrentFault = 8.0f;
  c.fetDerateC = 70.0f;
  c.fetCutoffC = 85.0f;
  c.motorDerateC = 80.0f;
  c.motorCutoffC = 100.0f;
  c.ignoreMotorTemp = true;
  c.rampAmpsPerS = 10.0f;
  c.minCadenceRpm = 10.0f;
  c.taperStartKmh = 22.0f;
  c.speedLimitKmh = 25.0f;
  c.commsTimeoutMs = 1000;
  c.levels = 5;
  return c;
}

static bool finite(float x) { return !isnan(x) && !isinf(x); }

// 1 below start, linear to 0 at end.
static float derate(float x, float start, float end) {
  if (x <= start) return 1.0f;
  if (x >= end) return 0.0f;
  return (end - x) / (end - start);
}

Outputs Controller::out(bool chargeEnable) {
  Outputs o;
  o.state = state_;
  o.fault = fault_;
  o.motorCurrent = current_;
  o.chargeEnable = chargeEnable;
  return o;
}

Outputs Controller::trip(Fault f) {
  state_ = ST_FAULT; fault_ = f; current_ = 0;
  return out(false);
}

Outputs Controller::step(const Inputs& in, uint32_t dtMs) {
  if (!in.powerOn) {           // power off clears a latched fault
    state_ = ST_OFF; fault_ = F_NONE; current_ = 0;
    return out(false);
  }
  // A flat pack may still be charged: an under-voltage fault yields to a present charger.
  bool undervoltCharge = state_ == ST_FAULT && fault_ == F_UNDERVOLT && in.chargerPresent;
  if (state_ == ST_FAULT && !undervoltCharge) { current_ = 0; return out(false); }  // latched until power cycle

  if (!finite(in.packVoltage) || !finite(in.batteryCurrent) || !finite(in.tempFet) ||
      !finite(in.tempMotor) || !finite(in.speedKmh) || !finite(in.cadenceRpm))
    return trip(F_SENSOR);
  if (in.msSinceValues > cfg_.commsTimeoutMs) return trip(F_COMMS);
  if (in.packVoltage > cfg_.vMax + cfg_.vTol) return trip(F_OVERVOLT);
  if (in.vescFault != 0) return trip(F_VESC);
  if (in.tempFet >= cfg_.fetCutoffC) return trip(F_OVERTEMP);
  if (!cfg_.ignoreMotorTemp && in.tempMotor >= cfg_.motorCutoffC) return trip(F_OVERTEMP);
  if (in.batteryCurrent > cfg_.batteryCurrentFault) return trip(F_OVERCURRENT);

  if (in.chargerPresent) {     // never drive the motor while charging
    state_ = ST_CHARGE; fault_ = F_NONE; current_ = 0;
    return out(in.packVoltage < cfg_.vMax);
  }
  if (in.packVoltage < cfg_.vMin) return trip(F_UNDERVOLT);

  uint8_t lvl = in.assistLevel > cfg_.levels ? cfg_.levels : in.assistLevel;
  if (in.brake || lvl == 0 || in.cadenceRpm < cfg_.minCadenceRpm) {
    state_ = ST_IDLE; current_ = 0;   // immediate zero
    return out(false);
  }

  float speed = fabsf(in.speedKmh);
  float target = cfg_.maxMotorCurrent * lvl / cfg_.levels;
  target *= derate(speed, cfg_.taperStartKmh, cfg_.speedLimitKmh);
  target *= derate(in.tempFet, cfg_.fetDerateC, cfg_.fetCutoffC);
  if (!cfg_.ignoreMotorTemp)
    target *= derate(in.tempMotor, cfg_.motorDerateC, cfg_.motorCutoffC);
  if (in.batteryCurrent > cfg_.batteryCurrentLimit && current_ > 0) {
    float capped = current_ * cfg_.batteryCurrentLimit / in.batteryCurrent;
    if (capped < target) target = capped;
  }
  if (target < 0) target = 0;
  if (target > cfg_.maxMotorCurrent) target = cfg_.maxMotorCurrent;

  float maxStep = cfg_.rampAmpsPerS * dtMs / 1000.0f;
  if (target > current_ + maxStep) current_ += maxStep;
  else current_ = target;      // decreases apply at once
  state_ = ST_RUN;
  return out(false);
}

const char* stateName(State s) {
  switch (s) {
    case ST_OFF: return "OFF";
    case ST_IDLE: return "IDLE";
    case ST_RUN: return "RUN";
    case ST_CHARGE: return "CHARGE";
    default: return "FAULT";
  }
}

const char* faultName(Fault f) {
  switch (f) {
    case F_NONE: return "";
    case F_OVERVOLT: return "OVER V";
    case F_UNDERVOLT: return "UNDER V";
    case F_COMMS: return "NO VESC";
    case F_SENSOR: return "SENSOR";
    case F_VESC: return "VESC FLT";
    case F_OVERTEMP: return "HOT";
    default: return "OVER A";
  }
}
