// SPDX-License-Identifier: MIT
// Pin map and wheel settings. Check every pin against your board (ESP32 or Pico 2).
#pragma once

#if defined(ARDUINO_ARCH_RP2040)
// Raspberry Pi Pico 2 (RP2350), Arduino-Pico core. GPx numbers.
#define VESC_PORT Serial1   // UART0
#define PIN_VESC_TX 0       // GP0 -> VESC RX
#define PIN_VESC_RX 1       // GP1 <- VESC TX
#define TELEM_PORT Serial2  // UART1 to the optional Pi Zero 2 W dashboard
#define PIN_TELEM_TX 4      // GP4 -> Pi Zero GPIO15 (RXD)
#define PIN_TELEM_RX 5      // GP5 (unused input)
#define PIN_PAS 2
#define PIN_BRAKE_L 6       // NC brake switch to GND; opens when pulled (open = brake = 0 A)
#define PIN_BRAKE_R 7       // same NC wiring as PIN_BRAKE_L
#define PIN_BTN_UP 8
#define PIN_BTN_DOWN 9
#define PIN_BTN_POWER 10
#define PIN_CHARGER_SENSE 26  // ADC0, divider from MPPT output (< 3.3 V)
#define PIN_CHARGE_EN 15
#define PIN_OLED_SDA 20       // I2C0
#define PIN_OLED_SCL 21
#else
// ESP32 dev board.
#define VESC_PORT Serial2
#define TELEM_PORT Serial     // UART0 / USB, 115200
#define PIN_VESC_RX 16      // ESP32 RX2  <- VESC TX
#define PIN_VESC_TX 17      // ESP32 TX2  -> VESC RX

#define PIN_PAS 27          // cadence sensor signal (open collector, pull-up)
#define PIN_BRAKE_L 25      // NC brake switch to GND; opens when pulled (open = brake = 0 A)
#define PIN_BRAKE_R 26      // same NC wiring as PIN_BRAKE_L
#define PIN_BTN_UP 32
#define PIN_BTN_DOWN 33
#define PIN_BTN_POWER 14
#define PIN_CHARGER_SENSE 34  // ADC, divider from MPPT output; input-only pin
#define PIN_CHARGE_EN 13      // drives charge relay/MOSFET module (optional)
#define PIN_OLED_SDA 21
#define PIN_OLED_SCL 22

#endif
#define VESC_BAUD 115200
#define TELEM_BAUD 115200
#define TELEM_EVERY_MS 500
#define SOLAR_SENSE_V_PER_COUNT (66.0f / 4095.0f)  // set from your divider; 66 V full scale example

#define PAS_MAGNETS 8
#define PAS_TIMEOUT_MS 500
#define PAS_MAX_CADENCE_RPM 200
#define PAS_NEED_VALID 3
#define IGNORE_MOTOR_TEMP 1  // set to 0 if the hub has a motor temperature sensor
#define CHARGER_SENSE_MIN_ADC 1500  // raw ADC above this = charger present; calibrate

#define MOTOR_POLE_PAIRS 10         // set from VESC motor detection
#define WHEEL_CIRC_M 2.07f          // 26 in wheel; measure yours
#define HUB_GEAR_RATIO 1.0f         // erpm/pole-pairs is rotor rpm; set internal gear ratio for geared hubs

#define LOOP_MS 50
#define WDT_TIMEOUT_MS 1000  // hardware WDT; pet only after a completed loop tick
#define VALUES_EVERY_MS 200
