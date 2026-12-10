# Open Alternative-Energy Kit Template

This template defines the standard structure for creating **open-source, economically viable, easy-to-build alternative-energy kits that work in any country**—whether it's an e-bike conversion, solar charging station, solar recumbent trike, off-grid 48 V power pack, or micro-wind/hydro controller.

---

## 1. Core Principles

1. **Simple & easy to build first:** A first-time builder with basic hand tools should be able to understand the kit in 5 minutes and follow the build guide step by step.
2. **Economically viable in any country:** Never lock a kit to one country's store or one proprietary brand. Specify electrical/mechanical specs and list generic `local_equivalent` parts.
3. **Core vs. optional separation:** Clearly separate the minimum viable `core` build from optional add-ons (solar, dashboards, telemetry, 3D simulator).
4. **Safety first & honest status:** Hardware fail-safes (fuses, NC cut-offs, watchdogs) must never depend on optional software or Linux boards. Clearly mark unverified/unreviewed items.
5. **Open licenses:** Use permissive open licenses (MIT for code/docs/CAD, CERN-OHL where appropriate) and never bundle incompatible closed firmware.
6. **Simulation is a side tool:** If you include a browser/physics simulator (`sim/`), treat it as a testing bench for validating builds—not a prerequisite to building the hardware.

---

## 2. Standard Repository Layout

```text
<kit-repo>/
├── README.md              # 5-minute overview, mission, safety banner, repo map, test commands
├── LICENSE                # MIT (or open hardware license)
├── SAFETY.md              # Hazards, ratings, regulatory flags (plus .es/.fr/... translations)
├── BUILD-GUIDE.md         # Step-by-step build & power-up checklist (plus translations)
├── BOM.csv                # Country-adaptable parts list (schema below)
├── docs/
│   ├── WIRING.md          # Mermaid wiring diagram + pinout table
│   └── TELEMETRY.md       # Optional: data/protocol spec & CO2/energy calculation method
├── firmware/              # Microcontroller code (PlatformIO) + native PC unit tests
├── cad/                   # Parametric OpenSCAD (.scad) files (PETG/ASA printable)
├── dashboard/             # Optional: companion display/logger + automated tests
└── sim/                   # Optional: browser simulator for testing builds before buying parts
```

---

## 3. Standard `BOM.csv` Schema

Every kit's `BOM.csv` should include these columns so builders in any country can filter and source locally:

| Column | Purpose | Allowed / Example Values |
|---|---|---|
| `item` | Line number | `1`, `2`, ... |
| `qty` | Quantity required | `1`, `3`, ... |
| `part` | Short part name | `Main fuse and holder` |
| `spec` | Required electrical/mechanical spec | `DC rated >= 60 V; 15 A` |
| `category` | Build tier so builders can start minimal | `core`, `optional-solar`, `optional-dashboard`, `alternative` |
| `sourcing_tier` | Where to find it locally | `local-commodity`, `regional-bike-shop`, `global-electronics`, `3d-print` |
| `local_equivalent` | Generic search terms / local substitutes | `60 V+ DC solar cartridge fuse or DC MCB` |
| `source_ref` | Optional research reference ID | `S11` (blank if unsourced) |
| `source_url` | Optional reference link (not an endorsement) | URL or blank |
| `price` | Observed reference price (not a quote) | Number or blank |
| `currency` | ISO currency code | `MXN`, `USD`, `EUR`, `BRL`, ... |
| `notes` | Safety caveats, verification status, sizing rules | Always mark unverified claims as `UNVERIFIED` |

---

## 4. Minimum Viable Kit Checklist (v1)

Before publishing a new alternative-energy kit:

- [ ] **Safety review doc (`SAFETY.md`):** Electrical hazards, voltage/current ratings, fire/thermal risks, mechanical loads, and explicit "unreviewed / not certified" disclaimer until reviewed.
- [ ] **Core-only build path:** A builder can filter `BOM.csv` by `category=core` and build a working unit without optional add-ons.
- [ ] **Local sourcing covered:** Every `core` line in `BOM.csv` has a clear `spec`, `sourcing_tier`, and `local_equivalent`.
- [ ] **Wiring & power-up checklist:** `docs/WIRING.md` matches the firmware pinout, and `BUILD-GUIDE.md` ends with a safe, step-by-step first power-up test.
- [ ] **Automated tests:** Firmware core logic has native unit tests (`pio test -e native`) that run on any PC without hardware attached.
- [ ] **Parametric CAD:** Any 3D-printed parts expose dimensions as parameters at the top of each `.scad` file and specify non-PLA outdoor filament (PETG/ASA).

---

## 5. Country Adaptation Checklist

To localize a kit for a new country or region:

1. **Language:** Translate `SAFETY.<lang>.md` and `BUILD-GUIDE.<lang>.md` (mark machine-assisted translations clearly until native-reviewed).
2. **Local regulations:** Add a bullet under Regulatory Flags in `SAFETY.md` noting local power/speed/electrical rules (and flag whether they have been legally verified).
3. **Local BOM check:** Verify that `local_equivalent` items are available locally and record dated reference prices/currency where helpful.
4. **Grid / climate parameters:** If the kit includes solar or CO2 estimates, document local grid emissions factor and solar irradiance defaults in `docs/TELEMETRY.md`.
