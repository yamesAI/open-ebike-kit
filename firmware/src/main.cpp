// SPDX-License-Identifier: MIT
// Display + logic board for ESP32 or Raspberry Pi Pico 2 (RP2350). Talks to an unmodified VESC
// over UART. All safety cut-offs run here, never on the optional Linux dashboard.
#include <Arduino.h>
#include <U8g2lib.h>
#include <Wire.h>
#include <math.h>
#if defined(ARDUINO_ARCH_ESP32)
#include <esp_task_wdt.h>
#endif
#include "config.h"
#include "controller.h"
#include "pas.h"
#include "brakes.h"
#include "watchdog.h"
#include "telemetry.h"
#include "vesc_proto.h"

static U8G2_SH1106_128X64_NONAME_F_HW_I2C oled(U8G2_R0, U8X8_PIN_NONE);
static Config boardConfig() {
  Config c = defaultConfig();
  c.ignoreMotorTemp = IGNORE_MOTOR_TEMP;
  return c;
}
static const Config cfg = boardConfig();
static Controller ctrl(cfg);
static Pas pas(PAS_MAGNETS, PAS_TIMEOUT_MS, PAS_MAX_CADENCE_RPM, PAS_NEED_VALID);
static vesc::Decoder dec;
static vesc::Values vals;
static uint32_t lastValuesMs = 0, lastLoopMs = 0, lastReqMs = 0, lastTelemMs = 0;
static bool powerOn = false;
static uint8_t level = 1;
static Outputs lastOut;

#ifndef IRAM_ATTR
#define IRAM_ATTR
#endif

// Debounce and the cadence window run inside Pas::onEdge (pure core, ISR-safe).
static void IRAM_ATTR onPas() { pas.onEdge(millis()); }

static bool pressed(int pin, bool& prev) {
  bool now = digitalRead(pin) == LOW;
  bool edge = now && !prev;
  prev = now;
  return edge;
}

static float speedKmh() {
  float wheelRpm = (float)vals.rpm / MOTOR_POLE_PAIRS / HUB_GEAR_RATIO;
  return fabsf(wheelRpm * WHEEL_CIRC_M * 60.0f / 1000.0f);  // direction-independent
}

static void sendCurrent(float a) {
  uint8_t b[16];
  size_t n = vesc::packSetCurrent(a, cfg.maxMotorCurrent, b, sizeof b);
  VESC_PORT.write(b, n);
}

static void draw(float spd) {
  oled.clearBuffer();
  oled.setFont(u8g2_font_logisoso24_tn);
  char s[16];
  snprintf(s, sizeof s, "%.0f", spd);
  oled.drawStr(0, 28, s);
  oled.setFont(u8g2_font_6x10_tf);
  oled.drawStr(48, 28, "km/h");
  snprintf(s, sizeof s, "PAS %u", level);
  oled.drawStr(90, 10, s);
  snprintf(s, sizeof s, "%.1fV", vals.vIn);
  oled.drawStr(0, 46, s);
  snprintf(s, sizeof s, "%.1fA", lastOut.motorCurrent);
  oled.drawStr(60, 46, s);
  oled.drawStr(0, 62, stateName(lastOut.state));
  if (lastOut.state == ST_FAULT) {
    oled.drawStr(60, 62, faultName(lastOut.fault));
  }
  oled.sendBuffer();
}

void setup() {
#if defined(ARDUINO_ARCH_RP2040)
  VESC_PORT.setTX(PIN_VESC_TX); VESC_PORT.setRX(PIN_VESC_RX);
  VESC_PORT.begin(VESC_BAUD);
  TELEM_PORT.setTX(PIN_TELEM_TX); TELEM_PORT.setRX(PIN_TELEM_RX);
  Wire.setSDA(PIN_OLED_SDA); Wire.setSCL(PIN_OLED_SCL);
  Wire.begin();
#else
  VESC_PORT.begin(VESC_BAUD, SERIAL_8N1, PIN_VESC_RX, PIN_VESC_TX);
  Wire.begin(PIN_OLED_SDA, PIN_OLED_SCL);
#endif
  TELEM_PORT.begin(TELEM_BAUD);
  analogReadResolution(12);
  pinMode(PIN_PAS, INPUT_PULLUP);
  pinMode(PIN_BRAKE_L, INPUT_PULLUP);
  pinMode(PIN_BRAKE_R, INPUT_PULLUP);
  pinMode(PIN_BTN_UP, INPUT_PULLUP);
  pinMode(PIN_BTN_DOWN, INPUT_PULLUP);
  pinMode(PIN_BTN_POWER, INPUT_PULLUP);
  // Hardware 10 k pull-down on the relay input required (default-off / normally open).
  // pinMode alone leaves the pad high-Z until this line runs.
  digitalWrite(PIN_CHARGE_EN, LOW);
  pinMode(PIN_CHARGE_EN, OUTPUT);
  digitalWrite(PIN_CHARGE_EN, LOW);
  attachInterrupt(digitalPinToInterrupt(PIN_PAS), onPas, FALLING);
  oled.begin();
#if defined(ARDUINO_ARCH_RP2040)
  rp2040.wdt_begin(WDT_TIMEOUT_MS);
#elif defined(ARDUINO_ARCH_ESP32)
  {
    esp_task_wdt_config_t wdt = {
      .timeout_ms = WDT_TIMEOUT_MS,
      .idle_core_mask = 0,   // only the main loop; idle tasks must not keep us alive
      .trigger_panic = true,
    };
    if (esp_task_wdt_reconfigure(&wdt) != ESP_OK) esp_task_wdt_init(&wdt);
    esp_task_wdt_add(NULL);
  }
#endif
  memset(&vals, 0, sizeof vals);
}

void loop() {
  uint32_t now = millis();

  while (VESC_PORT.available()) {
    if (dec.feed((uint8_t)VESC_PORT.read()) && vesc::parseValues(dec.payload(), dec.length(), vals))
      lastValuesMs = now;
  }

  // NC: HIGH (open or unplugged, pull-up) = braking. LOW (closed to GND) = released.
  bool brake = brakeActiveNc(digitalRead(PIN_BRAKE_L) == HIGH, digitalRead(PIN_BRAKE_R) == HIGH);
  if (brake && lastOut.motorCurrent > 0) {   // brake cut-off: do not wait for the loop tick
    sendCurrent(0);
    lastOut.motorCurrent = 0;
  }

  if (now - lastLoopMs < LOOP_MS) return;
  uint32_t dt = now - lastLoopMs;
  lastLoopMs = now;

  static bool pUp = false, pDown = false, pPow = false;
  if (pressed(PIN_BTN_POWER, pPow)) powerOn = !powerOn && lastValuesMs != 0;  // no power-on until the VESC answers
  if (pressed(PIN_BTN_UP, pUp) && level < 5) level++;
  if (pressed(PIN_BTN_DOWN, pDown) && level > 0) level--;

  if (now - lastReqMs >= VALUES_EVERY_MS) {
    uint8_t b[8];
    VESC_PORT.write(b, vesc::packGetValues(b, sizeof b));
    lastReqMs = now;
  }

  float spd = speedKmh();
  Inputs in;
  in.powerOn = powerOn;
  in.brake = brake;
  int solarAdc = analogRead(PIN_CHARGER_SENSE);
  in.chargerPresent = solarAdc > CHARGER_SENSE_MIN_ADC;
  in.packVoltage = vals.vIn;
  in.batteryCurrent = vals.inputCurrent;
  in.tempFet = vals.tempFet;
  in.tempMotor = vals.tempMotor;
  in.vescFault = vals.fault;
  noInterrupts();
  Pas::View pasView = pas.view();
  interrupts();
  in.cadenceRpm = pas.rpmFrom(pasView, now);
  in.speedKmh = spd;
  in.assistLevel = level;
  in.msSinceValues = lastValuesMs ? now - lastValuesMs : 0xFFFFFFFFu;

  lastOut = ctrl.step(in, dt);
  digitalWrite(PIN_CHARGE_EN, lastOut.chargeEnable ? HIGH : LOW);
  if (powerOn) sendCurrent(lastOut.motorCurrent);  // sent every tick; VESC timeout stops the motor if we go silent
  draw(spd);
#if defined(ARDUINO_ARCH_RP2040)
  rp2040.wdt_reset();
#elif defined(ARDUINO_ARCH_ESP32)
  esp_task_wdt_reset();
#endif

  if (now - lastTelemMs >= TELEM_EVERY_MS) {   // one-way, informational only
    Telemetry t;
    t.ms = now; t.state = lastOut.state; t.fault = lastOut.fault; t.speedKmh = spd;
    t.packV = vals.vIn; t.batteryA = vals.inputCurrent; t.level = level;
    t.motorA = lastOut.motorCurrent; t.solarV = solarAdc * SOLAR_SENSE_V_PER_COUNT; t.solarW = -1;
    char line[128];
    size_t n = formatTelemetry(t, line, sizeof line);
    if (n) TELEM_PORT.write((const uint8_t*)line, n);
    lastTelemMs = now;
  }
}
