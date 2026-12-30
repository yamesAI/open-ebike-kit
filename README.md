# Open E-Bike Kit (v1)

**Open-source, economically viable, easy-to-build alternative-energy kits that work in any country.**

This repository is our first reference kit: open plans (MIT license, see [LICENSE](LICENSE)) for converting a standard pedal bicycle into an electric-assist bike—with optional solar charging—using generic, locally sourceable parts. Open plans only: nothing here is for sale, and no kit is sold.

> **Safety notice:** **Not certified. No claim of legal compliance anywhere. Needs a qualified review before anyone builds or rides this. Read [SAFETY.md](SAFETY.md) first** ([Español](SAFETY.es.md) · [Français](SAFETY.fr.md)).

---

![48V Electric Bicycle Conversion Kit — Open-Source Beginner Overview](docs/images/ebike-5-pieces-overview.jpg)

## Start Here (5-Minute Overview)

1. **New to electronics or hardware?** Start with **[START-HERE.md](START-HERE.md)** (zero-jargon guide with household tools, 🟢/🟡/🔴 skill badges, and a 30-second phone photo safety check).
2. **Read safety rules first:** [SAFETY.md](SAFETY.md) ([ES](SAFETY.es.md) · [FR](SAFETY.fr.md))
3. **Where to buy parts locally:** **[SHOPPING-GUIDE.md](SHOPPING-GUIDE.md)** (printable **EN / ES / FR "Show This to the Shopkeeper"** cards grouped by real local stores + detailed BOM item cards) or technical [BOM.csv](BOM.csv).
4. **Follow the full technical build guide:** [BUILD-GUIDE.md](BUILD-GUIDE.md) ([Español](BUILD-GUIDE.es.md) · [Français](BUILD-GUIDE.fr.md))
5. **Verify before riding:** run the unit tests below and complete the wheel-off-the-ground checklist in Section 6 of the build guide.
6. **Running a bike-shop conversion service or 2-day community build workshop?** See **[docs/COOP-WORKSHOP.md](docs/COOP-WORKSHOP.md)** (neighborhood micro-enterprise model, maintenance schedule, and workshop outline).
7. **Want to test a build virtually first?** Try the optional 3D physics simulator in [sim/](sim/) (`https://open-ebike-kit.yamesai.workers.dev`)—a side tool for testing motor/battery/solar combinations before buying hardware.

---

## What's in the v1 Reference Build

- **Core build (simplest & lowest cost):**
  - 48 V geared rear hub motor (~250 W class) + normally-closed (NC) brake-cut levers
  - 13S Li-ion battery pack with smart BMS (54.6 V full, ~39 V empty)
  - Unmodified VESC-class controller rated >= 60 V (GPL firmware, obtained separately)
  - Open logic board (MIT): **ESP32** *or* **Raspberry Pi Pico 2 (RP2350)** running the same core code (cadence PAS assist levels, fail-safe NC brake cut-off, hardware watchdog, run/charge state logic, VESC UART link)
  - Parametric 3D-printable mounts ([cad/](cad/)) in PETG/ASA
- **Optional add-ons:**
  - **Solar charging:** boost MPPT charge controller (54.6 V CV) + default-off charge relay
  - **Ride dashboard:** Raspberry Pi Zero 2 W ([dashboard/](dashboard/)) for speed, battery, assist, solar input, CSV ride log, and CO2-saved estimate. Safety cut-offs *never* depend on the Linux board.

---

## Repository Map

| Path | What it is |
|---|---|
| [START-HERE.md](START-HERE.md) | **Complete beginner's guide** (plain English, tools, 10-min first win, photo safety check) |
| [SHOPPING-GUIDE.md](SHOPPING-GUIDE.md) | Printable **EN / ES / FR "Show This to the Shopkeeper"** local sourcing cards + detailed BOM reference |
| [SAFETY.md](SAFETY.md) | Hazards and open safety/legal items ([ES](SAFETY.es.md) · [FR](SAFETY.fr.md)) |
| [BUILD-GUIDE.md](BUILD-GUIDE.md) | Technical step-by-step build & power-up guide ([ES](BUILD-GUIDE.es.md) · [FR](BUILD-GUIDE.fr.md)) |
| [BOM.csv](BOM.csv) | Country-adaptable parts list (core vs. optional, sourcing tier, local equivalents, circularity/repair/EoL notes) |
| [KIT-TEMPLATE.md](KIT-TEMPLATE.md) | Reusable template for creating new open alternative-energy kits (with SDG impact & circularity schema) |
| [docs/COOP-WORKSHOP.md](docs/COOP-WORKSHOP.md) | Neighborhood bike-shop & youth micro-enterprise conversion model, maintenance schedule & 2-day workshop outline |
| [docs/WIRING.md](docs/WIRING.md) | Wiring diagram (Mermaid) for ESP32 and Raspberry Pi variants |
| [docs/VESC-CONFIG.md](docs/VESC-CONFIG.md) | VESC Tool settings (verify on hardware) |
| [docs/TELEMETRY.md](docs/TELEMETRY.md) | Telemetry line protocol, CO2 estimate method, and `sdg-impact-v1` summary schema |
| [docs/SDG-IMPACT.md](docs/SDG-IMPACT.md) | UN SDG sub-target mapping, DNSH lifecycle audit, and affordability check |
| [firmware/](firmware/) | ESP32 / Pico 2 firmware (PlatformIO, Arduino) + native unit tests |
| [dashboard/](dashboard/) | Optional Pi Zero 2 W dashboard (Python) + pytest |
| [cad/](cad/) | Parametric OpenSCAD mounts (display, controller box, PAS bracket, Pi Zero case, solar clamp) |
| [sim/](sim/) | Optional browser 3D MuJoCo simulator (side project for testing builds) |

---

## Running Tests

```bash
cd firmware && pio test -e native
cd dashboard && python3 -m pytest tests
```

Optional simulator (local preview):
```bash
cd sim && npm ci && npm run dev
```
