// SPDX-License-Identifier: MIT
#include "controller.h"

Config defaultConfig() {
  Config c;
  c.vMax = 54.6f;
  c.vMin = 39.0f;
  c.vTol = 0.3f;
  c.maxCurrent = 6.0f;      // ~250 W at ~42 V nominal-ish; confirm on hardware
  c.rampAmpsPerS = 10.0f;
  c.minCadenceRpm = 10.0f;
  c.taperStartKmh = 22.0f;
  c.speedLimitKmh = 25.0f;
  c.commsTimeoutMs = 1000;
  c.levels = 5;
  return c;
}

Outputs Controller::out(bool chargeEnable) {
  Outputs o;
  o.state = state_;
  o.fault = fault_;
  o.motorCurrent = current_;
  o.chargeEnable = chargeEnable;
  return o;
}

Outputs Controller::step(const Inputs& in, uint32_t dtMs) {
  if (!in.powerOn) {           // power off clears a latched fault
    state_ = ST_OFF; fault_ = F_NONE; current_ = 0;
    return out(false);
  }
  if (state_ == ST_FAULT) { current_ = 0; return out(false); }   // latched until power cycle

  Fault f = F_NONE;
  if (in.msSinceValues > cfg_.commsTimeoutMs) f = F_COMMS;
  else if (in.packVoltage > cfg_.vMax + cfg_.vTol) f = F_OVERVOLT;
  else if (in.packVoltage < cfg_.vMin) f = F_UNDERVOLT;
  if (f != F_NONE) {
    state_ = ST_FAULT; fault_ = f; current_ = 0;
    return out(false);
  }

  if (in.chargerPresent) {     // never drive the motor while charging
    state_ = ST_CHARGE; current_ = 0;
    return out(in.packVoltage < cfg_.vMax);
  }

  uint8_t lvl = in.assistLevel > cfg_.levels ? cfg_.levels : in.assistLevel;
  if (in.brake || lvl == 0 || in.cadenceRpm < cfg_.minCadenceRpm) {
    state_ = ST_IDLE; current_ = 0;   // immediate zero
    return out(false);
  }

  float target = cfg_.maxCurrent * lvl / cfg_.levels;
  if (in.speedKmh >= cfg_.speedLimitKmh) target = 0;
  else if (in.speedKmh > cfg_.taperStartKmh)
    target *= (cfg_.speedLimitKmh - in.speedKmh) / (cfg_.speedLimitKmh - cfg_.taperStartKmh);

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
