# Open e-bike conversion kit, v1 (design package)

Open plans for converting a pedal bike to electric assist. MIT licence (see LICENSE).
Open plans only: nothing here is for sale, and no kit is sold.

**Not certified. No claim of legal compliance anywhere. Needs a qualified review
before anyone builds or rides this. Read [SAFETY.md](SAFETY.md) first.**

v1 reference build (Mexico first):
- geared 48 V rear hub motor, ~250 W class
- 13S Li-ion pack with BMS (54.6 V full, ~39 V empty)
- unmodified VESC-class controller (GPL firmware, obtained separately, not included)
- our ESP32 display and logic board (MIT): cadence PAS assist levels, brake cut-off,
  run/charge state logic, VESC UART link
- optional MPPT solar charging
- Raspberry Pi variant: Pico 2 (RP2350) in place of the ESP32 (same core code), plus an optional
  Pi Zero 2 W dashboard (speed, battery, assist, solar, ride log, CO2-saved estimate). Safety
  cut-offs never depend on the Linux board.

| Path | What |
|---|---|
| BOM.csv | Parts list; prices and URLs only where our research saw one |
| docs/WIRING.md | Wiring diagram (mermaid) |
| docs/VESC-CONFIG.md | VESC Tool setting notes (verify on hardware) |
| firmware/ | ESP32 / Pico 2 firmware (PlatformIO, Arduino) + native unit tests |
| dashboard/ | Optional Pi Zero 2 W dashboard (Python) + pytest |
| docs/TELEMETRY.md | Telemetry line protocol and CO2 estimate method |
| cad/ | OpenSCAD parametric mounts (display, controller box, PAS bracket, Pi Zero case) |
| BUILD-GUIDE.md | Build guide (EN); .es / .fr: safety steps translated, rest stub |
| SAFETY.md | Hazards and open safety/legal items (SAFETY.es.md, SAFETY.fr.md: machine-assisted, need native review) |

Tests: `cd firmware && pio test -e native`; `cd dashboard && python3 -m pytest tests`
