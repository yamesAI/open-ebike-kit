// SPDX-License-Identifier: MIT
#include <unity.h>
#include <math.h>
#include <stdio.h>
#include <string.h>
#include "controller.h"
#include "pas.h"
#include "brakes.h"
#include "watchdog.h"
#include "telemetry.h"
#include "vesc_proto.h"

void setUp() {}
void tearDown() {}

static Inputs riding() {
  Inputs in;
  in.powerOn = true; in.brake = false; in.chargerPresent = false;
  in.packVoltage = 48.0f; in.cadenceRpm = 60.0f; in.speedKmh = 15.0f;
  in.assistLevel = 5; in.msSinceValues = 50;
  in.batteryCurrent = 3.0f; in.tempFet = 35.0f; in.tempMotor = 40.0f; in.vescFault = 0;
  return in;
}

static Outputs runFor(Controller& c, const Inputs& in, int steps) {
  Outputs o = c.step(in, 50);
  for (int i = 1; i < steps; ++i) o = c.step(in, 50);
  return o;
}

void test_power_off_is_off() {
  Controller c(defaultConfig());
  Inputs in = riding(); in.powerOn = false;
  Outputs o = c.step(in, 50);
  TEST_ASSERT_EQUAL(ST_OFF, o.state);
  TEST_ASSERT_EQUAL_FLOAT(0, o.motorCurrent);
}

void test_pedalling_runs_and_ramps() {
  Controller c(defaultConfig());
  Outputs o = c.step(riding(), 50);
  TEST_ASSERT_EQUAL(ST_RUN, o.state);
  TEST_ASSERT_FLOAT_WITHIN(0.01f, 0.5f, o.motorCurrent);  // 10 A/s * 50 ms
  o = runFor(c, riding(), 40);
  TEST_ASSERT_FLOAT_WITHIN(0.01f, 6.0f, o.motorCurrent);
}

void test_assist_level_scales_current() {
  Controller c(defaultConfig());
  Inputs in = riding(); in.assistLevel = 2;
  Outputs o = runFor(c, in, 40);
  TEST_ASSERT_FLOAT_WITHIN(0.01f, 2.4f, o.motorCurrent);
}

void test_brake_cuts_immediately() {
  Controller c(defaultConfig());
  runFor(c, riding(), 40);
  Inputs in = riding(); in.brake = true;
  Outputs o = c.step(in, 1);
  TEST_ASSERT_EQUAL(ST_IDLE, o.state);
  TEST_ASSERT_EQUAL_FLOAT(0, o.motorCurrent);
}

void test_stop_pedalling_cuts_immediately() {
  Controller c(defaultConfig());
  runFor(c, riding(), 40);
  Inputs in = riding(); in.cadenceRpm = 0;
  Outputs o = c.step(in, 1);
  TEST_ASSERT_EQUAL(ST_IDLE, o.state);
  TEST_ASSERT_EQUAL_FLOAT(0, o.motorCurrent);
}

void test_level_zero_no_assist() {
  Controller c(defaultConfig());
  Inputs in = riding(); in.assistLevel = 0;
  TEST_ASSERT_EQUAL_FLOAT(0, runFor(c, in, 10).motorCurrent);
}

void test_speed_taper_and_cutoff() {
  Controller c(defaultConfig());
  Inputs in = riding(); in.speedKmh = 23.5f;
  TEST_ASSERT_FLOAT_WITHIN(0.01f, 3.0f, runFor(c, in, 40).motorCurrent);
  in.speedKmh = 25.0f;
  TEST_ASSERT_EQUAL_FLOAT(0, c.step(in, 50).motorCurrent);
}

void test_charging_never_drives_motor() {
  Controller c(defaultConfig());
  runFor(c, riding(), 40);
  Inputs in = riding(); in.chargerPresent = true;
  Outputs o = c.step(in, 50);
  TEST_ASSERT_EQUAL(ST_CHARGE, o.state);
  TEST_ASSERT_EQUAL_FLOAT(0, o.motorCurrent);
  TEST_ASSERT_TRUE(o.chargeEnable);
}

void test_charge_disabled_at_full() {
  Controller c(defaultConfig());
  Inputs in = riding(); in.chargerPresent = true; in.packVoltage = 54.6f;
  Outputs o = c.step(in, 50);
  TEST_ASSERT_EQUAL(ST_CHARGE, o.state);
  TEST_ASSERT_FALSE(o.chargeEnable);
}

void test_overvoltage_faults_and_latches() {
  Controller c(defaultConfig());
  Inputs in = riding(); in.packVoltage = 55.0f;
  Outputs o = c.step(in, 50);
  TEST_ASSERT_EQUAL(ST_FAULT, o.state);
  TEST_ASSERT_EQUAL(F_OVERVOLT, o.fault);
  TEST_ASSERT_FALSE(o.chargeEnable);
  o = c.step(riding(), 50);        // voltage back to normal: still latched
  TEST_ASSERT_EQUAL(ST_FAULT, o.state);
  TEST_ASSERT_EQUAL_FLOAT(0, o.motorCurrent);
  in = riding(); in.powerOn = false;
  c.step(in, 50);                  // power cycle clears
  TEST_ASSERT_EQUAL(ST_RUN, c.step(riding(), 50).state);
}

void test_undervoltage_faults() {
  Controller c(defaultConfig());
  Inputs in = riding(); in.packVoltage = 38.9f;
  Outputs o = c.step(in, 50);
  TEST_ASSERT_EQUAL(ST_FAULT, o.state);
  TEST_ASSERT_EQUAL(F_UNDERVOLT, o.fault);
}

void test_comms_timeout_faults() {
  Controller c(defaultConfig());
  Inputs in = riding(); in.msSinceValues = 1500;
  Outputs o = c.step(in, 50);
  TEST_ASSERT_EQUAL(F_COMMS, o.fault);
  TEST_ASSERT_EQUAL_FLOAT(0, o.motorCurrent);
}

void test_crc16_check_value() {
  const uint8_t s[] = "123456789";
  TEST_ASSERT_EQUAL_HEX16(0x31C3, vesc::crc16(s, 9));  // CRC-16/XMODEM check value
}

void test_pack_set_current() {
  uint8_t b[16];
  size_t n = vesc::packSetCurrent(5.5f, 10.0f, b, sizeof b);
  TEST_ASSERT_EQUAL(10, n);
  const uint8_t exp[8] = {0x02, 5, vesc::COMM_SET_CURRENT, 0x00, 0x00, 0x15, 0x7C, 0};
  TEST_ASSERT_EQUAL_UINT8_ARRAY(exp, b, 7);   // 5500 mA = 0x157C
  uint16_t c = vesc::crc16(b + 2, 5);
  TEST_ASSERT_EQUAL_HEX8(c >> 8, b[7]);
  TEST_ASSERT_EQUAL_HEX8(c & 0xFF, b[8]);
  TEST_ASSERT_EQUAL_HEX8(0x03, b[9]);
}

void test_pack_get_values() {
  uint8_t b[8];
  TEST_ASSERT_EQUAL(6, vesc::packGetValues(b, sizeof b));
  TEST_ASSERT_EQUAL_HEX8(vesc::COMM_GET_VALUES, b[2]);
  TEST_ASSERT_EQUAL(0, vesc::packGetValues(b, 3));  // buffer too small
}

void test_decoder_roundtrip_and_bad_crc() {
  uint8_t b[16];
  size_t n = vesc::packSetCurrent(2.0f, 10.0f, b, sizeof b);
  vesc::Decoder d;
  bool done = false;
  d.feed(0x55);                                  // noise before start byte
  for (size_t i = 0; i < n; ++i) done = d.feed(b[i]);
  TEST_ASSERT_TRUE(done);
  TEST_ASSERT_EQUAL(5, d.length());
  TEST_ASSERT_EQUAL_HEX8(vesc::COMM_SET_CURRENT, d.payload()[0]);
  b[4] ^= 0xFF;                                  // corrupt payload
  done = false;
  for (size_t i = 0; i < n; ++i) done = d.feed(b[i]);
  TEST_ASSERT_FALSE(done);
}

void test_parse_values() {
  uint8_t p[60];
  memset(p, 0, sizeof p);
  p[0] = vesc::COMM_GET_VALUES;
  p[1] = 0x01; p[2] = 0x5E;                      // temp fet 35.0 C
  p[5] = 0; p[6] = 0; p[7] = 0x02; p[8] = 0x58;  // motor current 6.00 A
  p[27] = 0x01; p[28] = 0xE0;                    // v_in 48.0 V
  p[53] = 3;                                     // fault code
  vesc::Values v;
  TEST_ASSERT_TRUE(vesc::parseValues(p, 54, v));
  TEST_ASSERT_FLOAT_WITHIN(0.01f, 35.0f, v.tempFet);
  TEST_ASSERT_FLOAT_WITHIN(0.01f, 6.0f, v.motorCurrent);
  TEST_ASSERT_FLOAT_WITHIN(0.01f, 48.0f, v.vIn);
  TEST_ASSERT_EQUAL(3, v.fault);
  TEST_ASSERT_FALSE(vesc::parseValues(p, 53, v));
}

void test_pas_cadence() {
  Pas pas(8);
  TEST_ASSERT_EQUAL(38, pas.minPeriodMs());      // 200 rpm cap at 8 magnets
  TEST_ASSERT_EQUAL(3, pas.needValid());
  TEST_ASSERT_EQUAL_FLOAT(0, pas.rpm(0));
  pas.onEdge(1000); pas.onEdge(1125); pas.onEdge(1250);
  TEST_ASSERT_EQUAL_FLOAT(0, pas.rpm(1260));     // only 2 in-window periods so far
  pas.onEdge(1375);                              // 3rd period: 60 rpm
  TEST_ASSERT_FLOAT_WITHIN(0.01f, 60.0f, pas.rpm(1400));
  TEST_ASSERT_EQUAL_FLOAT(0, pas.rpm(1375 + 501));  // timed out: pedalling stopped
}

static int32_t sentMilliamps(float amps, float maxAmps) {
  uint8_t b[16];
  vesc::packSetCurrent(amps, maxAmps, b, sizeof b);
  return (int32_t)(((uint32_t)b[3] << 24) | ((uint32_t)b[4] << 16) | ((uint32_t)b[5] << 8) | b[6]);
}

// MN-1
void test_negative_speed_still_capped() {
  Controller c(defaultConfig());
  Inputs in = riding(); in.speedKmh = -30.0f;
  TEST_ASSERT_EQUAL_FLOAT(0, runFor(c, in, 40).motorCurrent);
  in.speedKmh = -23.5f;
  TEST_ASSERT_FLOAT_WITHIN(0.01f, 3.0f, runFor(c, in, 40).motorCurrent);
}

// MN-2
void test_pas_rejects_bounce() {
  Pas pas(8);
  pas.onEdge(1000); pas.onEdge(1001); pas.onEdge(1002);  // bounce only
  TEST_ASSERT_EQUAL_FLOAT(0, pas.rpm(1010));
  pas.onEdge(1125); pas.onEdge(1250); pas.onEdge(1375);
  TEST_ASSERT_FLOAT_WITHIN(0.01f, 60.0f, pas.rpm(1400));
}

// Mimic main.cpp: onEdge from the ISR at every edge, Controller::step only on a 50 ms tick.
// The 6.00 A in QC Re-run 1 was the motor-current command at assist 5; batteryCurrent in the
// fixture is 3 A, so the 4.58 A battery cap is not engaged. These tests require assist = 0 A.
static Outputs loopPas(Controller& c, Pas& pas, uint32_t t0, uint32_t t1, uint32_t edgeEvery) {
  Outputs o = c.step(riding(), 0);
  o.motorCurrent = 0;
  for (uint32_t t = t0; t <= t1; ++t) {
    if (edgeEvery && (t - t0) % edgeEvery == 0) pas.onEdge(t);
    if ((t - t0) % 50 == 0) {
      Inputs in = riding();
      in.cadenceRpm = pas.rpm(t);
      o = c.step(in, 50);
    }
  }
  return o;
}

// MN-2: QC 1 ms and 25 ms noise streams, sampled the way main.cpp used to (one rpm() per 50 ms).
void test_pas_1ms_noise_no_assist() {
  Pas pas(8);
  Controller c(defaultConfig());
  Outputs o = loopPas(c, pas, 1000, 3000, 1);
  TEST_ASSERT_EQUAL(ST_IDLE, o.state);
  TEST_ASSERT_EQUAL_FLOAT(0, o.motorCurrent);
}

void test_pas_25ms_noise_no_assist() {
  Pas pas(8);
  Controller c(defaultConfig());
  Outputs o = loopPas(c, pas, 1000, 3000, 25);   // 25 ms is above debounce, below min period (38 ms)
  TEST_ASSERT_EQUAL(ST_IDLE, o.state);
  TEST_ASSERT_EQUAL_FLOAT(0, o.motorCurrent);
  TEST_ASSERT_EQUAL(0, pas.validCount());        // each 25 ms edge reset the streak
}

void test_pas_single_spike_no_assist() {
  Pas pas(8);
  Controller c(defaultConfig());
  pas.onEdge(1000);                              // one stray pulse
  Outputs o = loopPas(c, pas, 1000, 2000, 0);
  TEST_ASSERT_EQUAL_FLOAT(0, o.motorCurrent);
  TEST_ASSERT_EQUAL(0, pas.validCount());
}

void test_pas_timeout_drops_assist() {
  Pas pas(8);
  Controller c(defaultConfig());
  Outputs o = loopPas(c, pas, 1000, 2000, 125);  // 60 rpm, enough time for 3 periods + ramp
  TEST_ASSERT_EQUAL(ST_RUN, o.state);
  TEST_ASSERT_TRUE(o.motorCurrent > 0);
  // no further edges; ticks past maxPeriod (500 ms) must drop to 0 A
  o = loopPas(c, pas, 2000, 2700, 0);
  TEST_ASSERT_EQUAL(ST_IDLE, o.state);
  TEST_ASSERT_EQUAL_FLOAT(0, o.motorCurrent);
}

void test_pas_real_cadence_through_loop() {
  Pas pas(8);
  Controller c(defaultConfig());
  Outputs o = loopPas(c, pas, 1000, 2500, 125);
  TEST_ASSERT_EQUAL(ST_RUN, o.state);
  TEST_ASSERT_FLOAT_WITHIN(0.01f, 6.0f, o.motorCurrent);  // motor command at assist 5
}

// I-5
void test_nan_speed_and_cadence_fault() {
  Controller c(defaultConfig());
  Inputs in = riding(); in.speedKmh = NAN;
  TEST_ASSERT_EQUAL(F_SENSOR, c.step(in, 50).fault);
  in = riding(); in.cadenceRpm = NAN;
  TEST_ASSERT_EQUAL(F_SENSOR, c.step(in, 50).fault);
}

void test_motor_temp_derate_band() {
  Config cfg = defaultConfig();
  cfg.ignoreMotorTemp = false;
  Controller c(cfg);
  Inputs in = riding(); in.tempMotor = 90.0f;    // halfway 80..100
  TEST_ASSERT_FLOAT_WITHIN(0.01f, 3.0f, runFor(c, in, 40).motorCurrent);
}

void test_ignore_motor_temp_flag() {
  Controller c(defaultConfig());                 // ignoreMotorTemp defaults true
  Inputs in = riding(); in.tempMotor = 150.0f;
  TEST_ASSERT_EQUAL(ST_RUN, c.step(in, 50).state);
  Config cfg = defaultConfig(); cfg.ignoreMotorTemp = false;
  Controller c2(cfg);
  TEST_ASSERT_EQUAL(F_OVERTEMP, c2.step(in, 50).fault);
}

// MN-3
void test_fet_temp_derates_then_faults() {
  Controller c(defaultConfig());
  Inputs in = riding(); in.tempFet = 77.5f;            // halfway 70..85
  TEST_ASSERT_FLOAT_WITHIN(0.01f, 3.0f, runFor(c, in, 40).motorCurrent);
  in.tempFet = 85.0f;
  Outputs o = c.step(in, 50);
  TEST_ASSERT_EQUAL(ST_FAULT, o.state);
  TEST_ASSERT_EQUAL(F_OVERTEMP, o.fault);
  TEST_ASSERT_EQUAL(ST_FAULT, c.step(riding(), 50).state);   // latched
}

void test_motor_temp_faults() {
  Config cfg = defaultConfig(); cfg.ignoreMotorTemp = false;
  Controller c(cfg);
  Inputs in = riding(); in.tempMotor = 100.0f;
  TEST_ASSERT_EQUAL(F_OVERTEMP, c.step(in, 50).fault);
}

void test_vesc_fault_code_faults() {
  Controller c(defaultConfig());
  Inputs in = riding(); in.vescFault = 2;
  Outputs o = c.step(in, 50);
  TEST_ASSERT_EQUAL(F_VESC, o.fault);
  TEST_ASSERT_EQUAL_FLOAT(0, o.motorCurrent);
}

void test_battery_current_derates_then_faults() {
  Controller c(defaultConfig());
  runFor(c, riding(), 40);                              // 6 A motor current
  Inputs in = riding(); in.batteryCurrent = 6.0f;       // above the 4.58 A cap
  TEST_ASSERT_FLOAT_WITHIN(0.02f, 4.58f, c.step(in, 50).motorCurrent);
  in.batteryCurrent = 8.5f;
  TEST_ASSERT_EQUAL(F_OVERCURRENT, c.step(in, 50).fault);
}

// MN-4
void test_charge_allowed_on_flat_pack() {
  Controller c(defaultConfig());
  Inputs in = riding(); in.packVoltage = 38.0f; in.chargerPresent = true;
  Outputs o = c.step(in, 50);
  TEST_ASSERT_EQUAL(ST_CHARGE, o.state);
  TEST_ASSERT_TRUE(o.chargeEnable);
  TEST_ASSERT_EQUAL_FLOAT(0, o.motorCurrent);
}

void test_undervolt_fault_yields_to_charger() {
  Controller c(defaultConfig());
  Inputs in = riding(); in.packVoltage = 38.0f;
  TEST_ASSERT_EQUAL(F_UNDERVOLT, c.step(in, 50).fault);
  in.chargerPresent = true;
  Outputs o = c.step(in, 50);
  TEST_ASSERT_EQUAL(ST_CHARGE, o.state);
  TEST_ASSERT_TRUE(o.chargeEnable);
  in.chargerPresent = false;                            // still flat, charger gone
  TEST_ASSERT_EQUAL(F_UNDERVOLT, c.step(in, 50).fault);
}

// MN-5
void test_battery_cap_is_250w_at_full_pack() {
  Config cfg = defaultConfig();
  TEST_ASSERT_TRUE(cfg.batteryCurrentLimit * cfg.vMax <= 250.0f + 0.01f);
  TEST_ASSERT_FLOAT_WITHIN(0.01f, 4.58f, cfg.batteryCurrentLimit);
}

// Info I-7
void test_nan_voltage_faults() {
  Controller c(defaultConfig());
  Inputs in = riding(); in.packVoltage = NAN;
  TEST_ASSERT_EQUAL(F_SENSOR, c.step(in, 50).fault);
}

void test_set_current_clamped() {
  TEST_ASSERT_EQUAL(6000, sentMilliamps(50.0f, 6.0f));
  TEST_ASSERT_EQUAL(0, sentMilliamps(-3.0f, 6.0f));
  TEST_ASSERT_EQUAL(0, sentMilliamps(NAN, 6.0f));
}

// v1.1 telemetry line (docs/TELEMETRY.md)
void test_telemetry_line() {
  Telemetry t;
  t.ms = 1234; t.state = ST_RUN; t.fault = F_NONE; t.speedKmh = 18.26f; t.packV = 48.1f;
  t.batteryA = 3.5f; t.level = 3; t.motorA = 4.2f; t.solarV = 0; t.solarW = -1;
  char line[128];
  size_t n = formatTelemetry(t, line, sizeof line);
  const char* body = "EBK,1,1234,2,0,183,4810,350,3,420,0,-1";
  char expect[128];
  snprintf(expect, sizeof expect, "$%s*%02X\n", body, nmeaChecksum(body, strlen(body)));
  TEST_ASSERT_EQUAL_STRING(expect, line);
  TEST_ASSERT_EQUAL(strlen(expect), n);
  TEST_ASSERT_EQUAL(0, formatTelemetry(t, line, 10));   // too small
}


// I-1: NC brake — open / unplugged line reads as braking (0 A).
void test_open_brake_line_gives_zero_current() {
  TEST_ASSERT_FALSE(brakeActiveNc(false, false));   // both closed to GND: not braking
  TEST_ASSERT_TRUE(brakeActiveNc(true, false));     // left open / unplugged
  TEST_ASSERT_TRUE(brakeActiveNc(false, true));
  TEST_ASSERT_TRUE(brakeActiveNc(true, true));
  Controller c(defaultConfig());
  Outputs o = runFor(c, riding(), 40);
  TEST_ASSERT_TRUE(o.motorCurrent > 0);
  Inputs in = riding();
  in.brake = brakeActiveNc(true, false);            // cut or unplugged left lever
  o = c.step(in, 1);
  TEST_ASSERT_EQUAL(ST_IDLE, o.state);
  TEST_ASSERT_EQUAL_FLOAT(0, o.motorCurrent);
}

// I-1: a stalled main loop leaves the watchdog unfed (software model of the hardware WDT).
void test_stalled_loop_leaves_watchdog_unfed() {
  Watchdog w(1000);
  TEST_ASSERT_FALSE(w.expired(50));                 // not started
  w.begin(0);
  for (uint32_t t = 0; t <= 200; t += 50) w.pet(t); // healthy 50 ms ticks
  TEST_ASSERT_FALSE(w.expired(200 + 1000));
  TEST_ASSERT_TRUE(w.expired(200 + 1001));          // stalled after the last pet
  w.pet(200 + 1001);
  TEST_ASSERT_FALSE(w.expired(200 + 1500));
}

// I-14: rpmFrom uses a snapshot, not a live racy read of the four fields.
void test_pas_rpm_from_snapshot() {
  Pas pas(8);
  pas.onEdge(1000); pas.onEdge(1125); pas.onEdge(1250); pas.onEdge(1375);
  Pas::View v = pas.view();
  TEST_ASSERT_TRUE(v.have);
  TEST_ASSERT_EQUAL(3, v.valid);
  TEST_ASSERT_FLOAT_WITHIN(0.01f, 60.0f, pas.rpmFrom(v, 1400));
  TEST_ASSERT_EQUAL_FLOAT(0, pas.rpmFrom(v, 1375 + 501));
}


int main() {
  UNITY_BEGIN();
  RUN_TEST(test_power_off_is_off);
  RUN_TEST(test_pedalling_runs_and_ramps);
  RUN_TEST(test_assist_level_scales_current);
  RUN_TEST(test_brake_cuts_immediately);
  RUN_TEST(test_stop_pedalling_cuts_immediately);
  RUN_TEST(test_level_zero_no_assist);
  RUN_TEST(test_speed_taper_and_cutoff);
  RUN_TEST(test_charging_never_drives_motor);
  RUN_TEST(test_charge_disabled_at_full);
  RUN_TEST(test_overvoltage_faults_and_latches);
  RUN_TEST(test_undervoltage_faults);
  RUN_TEST(test_comms_timeout_faults);
  RUN_TEST(test_crc16_check_value);
  RUN_TEST(test_pack_set_current);
  RUN_TEST(test_pack_get_values);
  RUN_TEST(test_decoder_roundtrip_and_bad_crc);
  RUN_TEST(test_parse_values);
  RUN_TEST(test_pas_cadence);
  RUN_TEST(test_negative_speed_still_capped);
  RUN_TEST(test_pas_rejects_bounce);
  RUN_TEST(test_pas_1ms_noise_no_assist);
  RUN_TEST(test_pas_25ms_noise_no_assist);
  RUN_TEST(test_pas_single_spike_no_assist);
  RUN_TEST(test_pas_timeout_drops_assist);
  RUN_TEST(test_pas_real_cadence_through_loop);
  RUN_TEST(test_nan_speed_and_cadence_fault);
  RUN_TEST(test_motor_temp_derate_band);
  RUN_TEST(test_ignore_motor_temp_flag);
  RUN_TEST(test_open_brake_line_gives_zero_current);
  RUN_TEST(test_stalled_loop_leaves_watchdog_unfed);
  RUN_TEST(test_pas_rpm_from_snapshot);
  RUN_TEST(test_fet_temp_derates_then_faults);
  RUN_TEST(test_motor_temp_faults);
  RUN_TEST(test_vesc_fault_code_faults);
  RUN_TEST(test_battery_current_derates_then_faults);
  RUN_TEST(test_charge_allowed_on_flat_pack);
  RUN_TEST(test_undervolt_fault_yields_to_charger);
  RUN_TEST(test_battery_cap_is_250w_at_full_pack);
  RUN_TEST(test_nan_voltage_faults);
  RUN_TEST(test_set_current_clamped);
  RUN_TEST(test_telemetry_line);
  return UNITY_END();
}
