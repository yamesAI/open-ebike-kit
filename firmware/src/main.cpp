// SPDX-License-Identifier: MIT
// ESP32 display + logic board. Talks to an unmodified VESC over UART.
#include <Arduino.h>
#include <U8g2lib.h>
#include <Wire.h>
#include <math.h>
#include "config.h"
#include "controller.h"
#include "pas.h"
#include "vesc_proto.h"

static U8G2_SH1106_128X64_NONAME_F_HW_I2C oled(U8G2_R0, U8X8_PIN_NONE);
static const Config cfg = defaultConfig();
static Controller ctrl(cfg);
static Pas pas(PAS_MAGNETS, PAS_TIMEOUT_MS);
static vesc::Decoder dec;
static vesc::Values vals;
static volatile uint32_t pasPulseMs = 0;
static volatile bool pasNew = false;
static uint32_t lastValuesMs = 0, lastLoopMs = 0, lastReqMs = 0;
static bool powerOn = false;
static uint8_t level = 1;
static Outputs lastOut;

static void IRAM_ATTR onPas() { pasPulseMs = millis(); pasNew = true; }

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
  Serial2.write(b, n);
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
  Serial2.begin(VESC_BAUD, SERIAL_8N1, PIN_VESC_RX, PIN_VESC_TX);
  pinMode(PIN_PAS, INPUT_PULLUP);
  pinMode(PIN_BRAKE_L, INPUT_PULLUP);
  pinMode(PIN_BRAKE_R, INPUT_PULLUP);
  pinMode(PIN_BTN_UP, INPUT_PULLUP);
  pinMode(PIN_BTN_DOWN, INPUT_PULLUP);
  pinMode(PIN_BTN_POWER, INPUT_PULLUP);
  pinMode(PIN_CHARGE_EN, OUTPUT);
  digitalWrite(PIN_CHARGE_EN, LOW);
  attachInterrupt(digitalPinToInterrupt(PIN_PAS), onPas, FALLING);
  Wire.begin(PIN_OLED_SDA, PIN_OLED_SCL);
  oled.begin();
  memset(&vals, 0, sizeof vals);
}

void loop() {
  uint32_t now = millis();

  while (Serial2.available()) {
    if (dec.feed((uint8_t)Serial2.read()) && vesc::parseValues(dec.payload(), dec.length(), vals))
      lastValuesMs = now;
  }

  bool brake = digitalRead(PIN_BRAKE_L) == LOW || digitalRead(PIN_BRAKE_R) == LOW;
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

  noInterrupts();
  bool np = pasNew; uint32_t pt = pasPulseMs; pasNew = false;
  interrupts();
  if (np) pas.pulse(pt);

  if (now - lastReqMs >= VALUES_EVERY_MS) {
    uint8_t b[8];
    Serial2.write(b, vesc::packGetValues(b, sizeof b));
    lastReqMs = now;
  }

  float spd = speedKmh();
  Inputs in;
  in.powerOn = powerOn;
  in.brake = brake;
  in.chargerPresent = analogRead(PIN_CHARGER_SENSE) > CHARGER_SENSE_MIN_ADC;
  in.packVoltage = vals.vIn;
  in.batteryCurrent = vals.inputCurrent;
  in.tempFet = vals.tempFet;
  in.tempMotor = vals.tempMotor;
  in.vescFault = vals.fault;
  in.cadenceRpm = pas.rpm(now);
  in.speedKmh = spd;
  in.assistLevel = level;
  in.msSinceValues = lastValuesMs ? now - lastValuesMs : 0xFFFFFFFFu;

  lastOut = ctrl.step(in, dt);
  digitalWrite(PIN_CHARGE_EN, lastOut.chargeEnable ? HIGH : LOW);
  if (powerOn) sendCurrent(lastOut.motorCurrent);  // sent every tick; VESC timeout stops the motor if we go silent
  draw(spd);
}
