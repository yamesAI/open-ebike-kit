# Build Guide (English) v1

> **Read [SAFETY.md](SAFETY.md) first.** This design needs a qualified review before anyone builds or rides it.
> Not certified; no claim of legal compliance.
>
> Other languages: [Español](BUILD-GUIDE.es.md) · [Français](BUILD-GUIDE.fr.md)

## At a Glance

- **Goal:** Build a reliable, low-cost 250 W pedal-assist e-bike using generic parts available in most countries.
- **Simplest path (Core build):** Filter [BOM.csv](BOM.csv) for `category=core` (items 1, 2, 4–11, 14–16; swap item 6 for item 17 if using Pico 2). Skip solar (items 12–13) and the Pi Zero dashboard (items 18–21) until the core bike works.
- **Steps:** (1) Print mounts → (2) Mechanical install → (3) Wire power & signals → (4) Configure VESC → (5) Flash ESP32/Pico 2 → (6) Wheel-off-the-ground safety checklist → (7) Ride test.

## 0. Before You Start
- **Parts:** See [BOM.csv](BOM.csv). Use the `spec`, `sourcing_tier`, and `local_equivalent` columns to source parts locally in your country (bike shops, solar/EV electrical suppliers, local electronics shops, or print services). Listed prices and URLs are reference snapshots from 2026-12-07, not offers.
- **Tools:** Hex keys, wheel tools, wire crimpers, soldering iron, multimeter, heat shrink, 3D printer (or a local print service), a PC with VESC Tool, and PlatformIO (VS Code or CLI).

## 1. Print the Mounts
Open each file in [cad/](cad/) in OpenSCAD, set the parameters at the top (handlebar diameter, tube diameter, controller size), render, export STL, and print in **PETG or ASA** (do not use PLA—it softens in sun and near a warm controller).
- `display_mount.scad`: `bar_d` = handlebar diameter.
- `controller_box.scad`: set `ctrl_l/w/h` from your controller; print `part="base"` and `part="lid"`.
- `pas_bracket.scad`: `tube_d` and `offset_z` so the sensor sits 1–3 mm from the magnets.

## 2. Mechanical Install
1. Replace the rear wheel with the hub-motor wheel. Fit torque arms. Route the motor cable along the chain stay with slack for wheel removal.
2. Fit the PAS magnet disc on the crank (bottom-bracket side) and the sensor bracket on the frame.
3. Fit normally-closed (NC) brake-cut switches (or rewire kit levers as NC): closed to GND when released; an open wire or unplugged lever must read as braking.
4. Mount the battery pack and controller box low and central; strap the box to the frame.
5. Clamp the display mount on the handlebar.

## 3. Wiring
Follow [docs/WIRING.md](docs/WIRING.md). Fuse, wire, and connectors—reference figures (example only, **needs a qualified review**): battery current is capped at **4.58 A** (250 W / 54.6 V). Example: main fuse **15 A** with a DC voltage rating of at least **60 V** (many common automotive blade fuses are rated only 32 V DC and are not suitable); battery leads **14 AWG** (~2.1 mm²) silicone wire for runs under 1 m; **XT60-class** connectors (check the maker's continuous rating is well above the fuse); signal wires **22–26 AWG**. Rule: `operating current < fuse <= BMS continuous discharge rating`, and `fuse < wire and connector current rating`. Never size the fuse or wire for the controller's 100 A class rating.

Fit the fuse and main switch first, keep the switch **OFF**, and check polarity with a multimeter before every connection. Check 3.3 V vs 5 V signal levels.

## 4. Controller Setup
Flash the official VESC firmware (unmodified) and configure it with VESC Tool following [docs/VESC-CONFIG.md](docs/VESC-CONFIG.md). Keep the wheel off the ground. FOC mode and regen support on the listed controller are UNVERIFIED (its shop listing does not state them): confirm on the controller in VESC Tool.

## 5. Flash the ESP32
```bash
cd firmware
pio test -e native      # logic tests on your PC
pio run -e esp32dev -t upload
```
Edit [firmware/src/config.h](firmware/src/config.h) first: pins, pole pairs, wheel circumference, gear ratio.

## 5b. Raspberry Pi Variant (Optional)
- **Pico 2 instead of the ESP32:** Wire per [docs/WIRING.md](docs/WIRING.md) (Raspberry Pi variant), then run `pio run -e pico2 -t upload` (hold BOOTSEL when plugging in the first time). Same logic and tests.
- **Pi Zero 2 W dashboard:** Print `cad/pi_zero_case.scad` (base and `part="lid"`). On Raspberry Pi OS enable the serial port (`raspi-config`: login shell over serial NO, serial hardware YES), copy `dashboard/`, run `pip install -r requirements.txt`, then run `python3 dash.py --port /dev/serial0`. It shows speed, battery, assist level, solar input, and a ride log (CSV) with a CO2-saved estimate (method and sources in [docs/TELEMETRY.md](docs/TELEMETRY.md); set `--grid-share` and `--displaced-share`). Power the Pi from its own 5 V regulator (BOM item 21), not from the ESP32/Pico buck.
- **Raspberry Pi OS security:** Set a non-default user password; leave SSH and Wi-Fi off if unused (the dashboard needs no network). See https://www.raspberrypi.com/documentation/computers/configuration.html
- **Safety isolation:** The dashboard is informational only. Every check in Section 6 must pass with it unplugged.

## 6. First Power-Up Checklist (Wheel Off the Ground)
- Display shows `OFF`, then `POWER` button → `IDLE` (needs the VESC to answer first).
- Pedal: `RUN`, motor ramps up. Stop pedalling: motor stops within about half a second.
- Pull each brake lever while pedalling: motor stops at once. Unplug one brake connector (open line): the motor must also stop (NC fail-safe).
- Assist `UP`/`DOWN` changes power; level `0` = no assist.
- Unplug the VESC UART: `FAULT "NO VESC"`, motor stops. Power cycle to clear.
- With the optional MPPT: charger present → `CHARGE`, no drive while charging (also allowed on a flat pack under 39 V).
- In VESC Tool, confirm battery current max **4.58 A** and the MOSFET temperature cut-offs are set. Set `IGNORE_MOTOR_TEMP=0` if a motor temperature sensor is fitted (`config.h`; the default is `1` for this BOM) and enable the VESC motor-temp cutoff. Leave the default at `1` if there is no sensor.
- Unplug the ESP32 (or its UART) while the motor runs: the motor must stop via the VESC app timeout.
- Spin the wheel and check the displayed speed matches a bike computer or GPS; fix pole pairs, gear ratio, and wheel circumference if not (otherwise the 25 km/h taper is wrong).

## 7. Ride Test
Only after a qualified review. Start in a safe, closed area at assist level 1.
