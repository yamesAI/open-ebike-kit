// SPDX-License-Identifier: MIT
// Pin map and wheel settings. Check every pin against your ESP32 board.
#pragma once

#define PIN_VESC_RX 16      // ESP32 RX2  <- VESC TX
#define PIN_VESC_TX 17      // ESP32 TX2  -> VESC RX
#define VESC_BAUD 115200

#define PIN_PAS 27          // cadence sensor signal (open collector, pull-up)
#define PIN_BRAKE_L 25      // brake lever switch to GND when pulled
#define PIN_BRAKE_R 26
#define PIN_BTN_UP 32
#define PIN_BTN_DOWN 33
#define PIN_BTN_POWER 14
#define PIN_CHARGER_SENSE 34  // ADC, divider from MPPT output; input-only pin
#define PIN_CHARGE_EN 13      // drives charge relay/MOSFET module (optional)
#define PIN_OLED_SDA 21
#define PIN_OLED_SCL 22

#define PAS_MAGNETS 8
#define PAS_TIMEOUT_MS 500
#define CHARGER_SENSE_MIN_ADC 1500  // raw ADC above this = charger present; calibrate

#define MOTOR_POLE_PAIRS 10         // set from VESC motor detection
#define WHEEL_CIRC_M 2.07f          // 26 in wheel; measure yours
#define HUB_GEAR_RATIO 1.0f         // erpm/pole-pairs is rotor rpm; set internal gear ratio for geared hubs

#define LOOP_MS 50
#define VALUES_EVERY_MS 200
