# Local Bike-Shop & Youth Micro-Enterprise Workshop Blueprint (`SDG 1, 5, 8, 11, 13`)

> **Open-Plans Model:** All hardware schematics, firmware, parametric CAD, and documentation in this repository are MIT-licensed and free to build. Neighborhood bicycle repair shops, women- and youth-led mobility cooperatives, and local solar technicians can earn sustainable livelihoods by offering **paid local bicycle conversions, cargo/delivery e-bike rentals, and solar battery charging stations**—without proprietary OEM lock-in.

> **Safety Gate:** This design is **not certified** and makes no claim of legal compliance in any jurisdiction. Every workshop and commercial conversion must read [SAFETY.md](../SAFETY.md) ([Español](../SAFETY.es.md) · [Français](../SAFETY.fr.md)) first and obtain a **qualified electrical/mechanical review** before any bike is ridden on public roads.

---

## 1. Neighborhood Bike-Shop & Youth Micro-Enterprise Conversion Model

Converting existing steel-frame pedal bicycles locally cuts upfront cost and embodied carbon compared to imported factory e-bikes while keeping repair skills and service revenue in the neighborhood:

1. **Units of local micro-enterprise service:**
   - **Paid bicycle conversions:** Bike mechanics retrofit a customer's existing commuter or cargo bike using locally sourced `[CORE]` parts from [BOM.csv](../BOM.csv) and [SHOPPING-GUIDE.md](../SHOPPING-GUIDE.md), charging transparent labor + parts pricing.
   - **Cargo & last-mile delivery e-bike rentals:** Cooperatives maintain a small fleet of 250 W pedal-assist cargo bikes rented by the day or week to market vendors, couriers, and community health workers—expanding safe, low-cost livelihood mobility (`SDG 1, 5, 8, 11`).
   - **Solar charging station:** A rooftop solar array paired with programmable `54.6 V` CV boost MPPT chargers (`BOM` items 12–13) provides low-cost daytime charging with zero grid-outage disruption (`SDG 7, 13`).
2. **Role of open telemetry (`dashboard/dash.py` & `sdg-impact-v1`):**
   - The optional Raspberry Pi Zero 2 W ride logger ([dashboard/dash.py](../dashboard/dash.py), powered by its own dedicated `60 V+ → 5 V` buck converter, BOM item 21) records distance, battery energy, solar input, and honest `sdg-impact-v1` summaries (see [TELEMETRY.md](TELEMETRY.md) and [SDG-IMPACT.md](SDG-IMPACT.md)).
   - Operators configure `--grid-share` and `--displaced-share` honestly (never claiming CO₂ savings when replacing walking or regular pedaling), and every exported summary remains transparently marked **`"verified": false`** until independently audited.
   - Safety cut-offs *never* depend on the Pi Zero dashboard; all fail-safe checks must pass with the dashboard unplugged.
3. **Preventive maintenance schedule (local mechanic job):**
   - **Weekly:** Check tire pressure, mechanical brake pad wear and stopping power (must stop the bike even at full motor power), torque-arm bolt tightness, axle nuts, and PAS magnet disc air gap (`1–3 mm`); inspect battery casing for swelling, dents, moisture, or odor (retire immediately if damaged).
   - **Monthly:** Test both Normally-Closed (NC) brake-cut levers and unplug-to-cut fail-safe with rear wheel off the ground; inspect `14 AWG` battery leads, XT60/Anderson connectors, `≥ 60 V DC` main fuse holder, and main DC switch for heat or looseness; check PETG/ASA printed mounts for cracks.
   - **Seasonally:** Re-verify VESC Tool battery current cap (`4.58 A` / `250 W` at `54.6 V`), MOSFET thermal cutoffs (`70–85 °C`), motor thermal cutoff (`80–100 °C` if sensor fitted), and speed calibration against GPS (`25 km/h` taper); inspect hub spokes, bearings, and solar MPPT `54.6 V` CV setpoint with a multimeter.

---

## 2. Two-Day Local Build Workshop Outline (`SDG 4, 8 & 11`)

- **Day 1 (Safety, Mechanical Conversion, Bench Wiring & Firmware Flash):**
  - **Mandatory Safety Briefing:** Review [SAFETY.md](../SAFETY.md) (`54.6 V DC` shock/arc/fire hazards of 13S Li-ion packs, mandatory `≥ 60 V DC` rating for fuse, switch, relay, and buck converters—never 32 V car blade fuses—BMS protection, lithium charging rules, and local road-law status).
  - **Mechanical Install:** Inspect donor bicycle frame dropouts and brakes; install the 48 V geared rear hub wheel with **torque arms**; mount the PAS magnet disc (`1–3 mm` gap), **Normally-Closed (NC)** brake-cut levers, and PETG/ASA mounts from [cad/](../cad/) (never PLA).
  - **Bench Wiring & Firmware:** Keep main switch **OFF** and battery unplugged; wire `15 A ≥ 60 V DC` main fuse on `RED (+)` first, verify `5.0 V` buck output before attaching the MCU, and complete the Phone Photo Safety Check in [START-HERE.md](../START-HERE.md). Flash the `ESP32` (1-click ESP Web Tools or `pio run -e esp32dev -t upload`) or `Raspberry Pi Pico 2` (`.uf2` drag-and-drop or `pio run -e pico2 -t upload`), and run `pio test -e native`.
- **Day 2 (VESC Configuration, Qualified Review & Safe Commissioning):**
  - **VESC Tool Setup (wheel off ground):** Follow [VESC-CONFIG.md](VESC-CONFIG.md) to set battery current max to **`4.58 A` (`≤ 250 W` at `54.6 V`)**, regen to **`0 A`**, app timeout enabled, MOSFET thermal cutoffs (`70–85 °C`), and motor thermal cutoff (`80–100 °C` if sensor installed).
  - **Qualified Review Sign-Off:** A qualified electrical/bicycle technician inspects fuse/wire sizing (`14 AWG` leads, `≥ 60 V DC` ratings), polarity, torque arms, and mechanical brakes before energizing the battery.
  - **Wheel-Off-the-Ground Commissioning Checklist:** Pass every check in Section 6 of [BUILD-GUIDE.md](../BUILD-GUIDE.md) with the optional Pi dashboard disconnected (`OFF → IDLE → RUN`, stop pedaling cuts assist in ~0.5 s, pulling or unplugging either NC brake lever cuts motor instantly, unplugging VESC UART triggers `FAULT "NO VESC"` and stops motor, speed matches GPS/bike computer).
  - **Slow Closed-Area Road Test:** Only after qualified sign-off, test ride in a flat, traffic-free area starting at **assist level 1**; verify braking distance and hand over the printed maintenance checklist and [SHOPPING-GUIDE.md](../SHOPPING-GUIDE.md).
