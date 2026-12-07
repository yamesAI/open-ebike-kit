# Build guide (English) v1

> Read SAFETY.md first. This design needs a qualified review before anyone builds or rides it.
> Not certified; no claim of legal compliance.

## 0. Before you start
- Parts: see BOM.csv. Prices and links are what our research saw on 2026-12-07, not offers.
- Tools: hex keys, wheel tools, crimpers, soldering iron, multimeter, heat shrink, 3D printer
  (or a print service), a PC with VESC Tool, and PlatformIO (VS Code or CLI).

## 1. Print the mounts
Open each file in cad/ in OpenSCAD, set the parameters at the top (handlebar diameter, tube
diameter, controller size), render, export STL, print in PETG or ASA.
- display_mount.scad: `bar_d` = handlebar diameter.
- controller_box.scad: set `ctrl_l/w/h` from your controller; print `part="base"` and `part="lid"`.
- pas_bracket.scad: `tube_d` and `offset_z` so the sensor sits 1-3 mm from the magnets.

## 2. Mechanical install
1. Replace the rear wheel with the hub-motor wheel. Fit torque arms. Route the motor cable along the
   chain stay with slack for wheel removal.
2. Fit the PAS magnet disc on the crank (bottom-bracket side) and the sensor bracket on the frame.
3. Fit normally-closed brake-cut switches (or rewire kit levers as NC): closed to GND when
   released; an open wire or unplugged lever must read as braking.
4. Mount the pack and controller box low and central; strap the box to the frame.
5. Clamp the display mount on the handlebar.

## 3. Wiring
Follow docs/WIRING.md. Fuse, wire and connectors: reference figures (example only, **needs a qualified review**): battery current is capped at 4.58 A (250 W / 54.6 V). Example: main fuse 15 A with a DC voltage rating of at least 60 V (many common automotive blade fuses are rated only 32 V DC: not suitable); battery leads 14 AWG (about 2.1 mm2) silicone wire for runs under 1 m; XT60-class connectors (check the maker's continuous rating is well above the fuse); signal wires 22-26 AWG. Rule: operating current < fuse <= BMS continuous discharge rating, and fuse < the wire's and connector's current rating. Never size the fuse or wire for the controller's 100 A class rating.

Fit the fuse and main switch first, keep the switch OFF, check polarity with
a multimeter before every connection. Check 3.3 V vs 5 V signal levels.

## 4. Controller setup
Flash the official VESC firmware (unmodified) and configure it with VESC Tool following
docs/VESC-CONFIG.md. Wheel off the ground. FOC mode and regen support on the listed controller are
UNVERIFIED (its shop listing does not state them): confirm on the controller in VESC Tool.

## 5. Flash the ESP32
```
cd firmware
pio test -e native      # logic tests on your PC
pio run -e esp32dev -t upload
```
Edit firmware/src/config.h first: pins, pole pairs, wheel circumference, gear ratio.

## 5b. Raspberry Pi variant (optional)
- **Pico 2 instead of the ESP32:** wire per docs/WIRING.md (Raspberry Pi variant), then
  `pio run -e pico2 -t upload` (hold BOOTSEL when plugging in the first time). Same logic and tests.
- **Pi Zero 2 W dashboard:** print cad/pi_zero_case.scad (base and `part="lid"`). On Raspberry Pi OS
  enable the serial port (raspi-config: login shell over serial NO, serial hardware YES), copy
  dashboard/, `pip install -r requirements.txt`, run `python3 dash.py --port /dev/serial0`.
  It shows speed, battery, assist level, solar input and a ride log (CSV) with a CO2-saved
  estimate (method and sources in docs/TELEMETRY.md; set --grid-share and --displaced-share).
  Power the Pi from its own 5 V regulator (BOM item 21), not from the ESP32/Pico buck.
- Raspberry Pi OS: set a non-default user password; leave SSH and Wi-Fi off if unused (the
  dashboard needs no network). See https://www.raspberrypi.com/documentation/computers/configuration.html
- The dashboard is informational only. Every check in section 6 must pass with it unplugged.

## 6. First power-up checklist (wheel off the ground)
- Display shows OFF, then POWER button -> IDLE (needs the VESC to answer first).
- Pedal: RUN, motor ramps up. Stop pedalling: motor stops within about half a second.
- Pull each brake lever while pedalling: motor stops at once. Unplug one brake connector
  (open line): the motor must also stop (NC fail-safe).
- Assist UP/DOWN changes power; level 0 = no assist.
- Unplug the VESC UART: FAULT "NO VESC", motor stops. Power cycle to clear.
- With the optional MPPT: charger present -> CHARGE, no drive while charging (also allowed on a
  flat pack under 39 V).
- In VESC Tool, confirm battery current max 4.58 A and the MOSFET temperature cut-offs are set.
  Set IGNORE_MOTOR_TEMP=0 if a motor temperature sensor is fitted (config.h; the default is 1
  for this BOM) and enable the VESC motor-temp cutoff. Leave the default at 1 if there is no sensor.
- Unplug the ESP32 (or its UART) while the motor runs: the motor must stop by the VESC app timeout.
- Spin the wheel and check the displayed speed matches a bike computer or GPS; fix pole pairs,
  gear ratio and wheel circumference if not (otherwise the 25 km/h taper is wrong).

## 7. Ride test
Only after a qualified review. Start in a safe, closed area at assist level 1.
