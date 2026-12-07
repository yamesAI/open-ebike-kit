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
3. Replace brake levers with the cut-off levers (or fit switches on existing levers).
4. Mount the pack and controller box low and central; strap the box to the frame.
5. Clamp the display mount on the handlebar.

## 3. Wiring
Follow docs/WIRING.md. Fit the fuse and main switch first, keep the switch OFF, check polarity with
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

## 6. First power-up checklist (wheel off the ground)
- Display shows OFF, then POWER button -> IDLE (needs the VESC to answer first).
- Pedal: RUN, motor ramps up. Stop pedalling: motor stops at once.
- Pull each brake lever while pedalling: motor stops at once.
- Assist UP/DOWN changes power; level 0 = no assist.
- Unplug the VESC UART: FAULT "NO VESC", motor stops. Power cycle to clear.
- With the optional MPPT: charger present -> CHARGE, no drive while charging.

## 7. Ride test
Only after a qualified review. Start in a safe, closed area at assist level 1.
