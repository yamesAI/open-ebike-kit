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
├── START-HERE.md          # Zero-jargon beginner guide (tools, 10-min first win, 🟢/🟡/🔴 steps, photo check)
├── SHOPPING-GUIDE.md      # Printable "Show This to the Shopkeeper" cards grouped by real local stores
├── LICENSE                # MIT (or open hardware license)
├── SAFETY.md              # Hazards, ratings, regulatory flags (plus .es/.fr/... translations)
├── BUILD-GUIDE.md         # Full technical build & power-up checklist (plus translations)
├── BOM.csv                # Country-adaptable parts list (schema below)
├── docs/
│   ├── WIRING.md          # Mermaid wiring diagram + pinout table
│   ├── TELEMETRY.md       # Optional: data/protocol spec, CO2/energy method & SDG telemetry schema
│   ├── SDG-IMPACT.md      # UN SDG sub-target mapping, lifecycle/DNSH audit & local affordability check
│   └── COOP-WORKSHOP.md   # Optional: local assembly, repair & cooperative workshop blueprint
├── firmware/              # Microcontroller code (PlatformIO) + native PC unit tests
├── cad/                   # Parametric OpenSCAD (.scad) files (PETG/ASA printable)
├── dashboard/             # Optional: companion display/logger + automated tests
└── sim/                   # Optional: browser simulator for testing builds before buying parts
```

---

## 3. Standard `BOM.csv` Schema

Every kit's `BOM.csv` should include these columns so builders in any country can filter, source locally, repair, and recycle parts responsibly:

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
| `repairability_note` | How to diagnose, service, or swap with basic tools (`SDG 12.5`) | `Replace blown cartridge fuse with identical DC rating; check inline crimp tightness` |
| `salvage_source` | Local reuse/e-waste/scrap harvesting option (`SDG 12.2`) | `Salvage from decommissioned solar combiner box or EV inverter (verify rating)` |
| `eol_disposal` | Safe end-of-life reuse, recycling, or disposal pathway (`SDG 12.4/12.5`) | `Recycle metal end-caps/copper holder as e-waste; reuse holder on future builds` |

---

## 4. Open SDG Telemetry Schema (`sdg-impact-v1`)

Kits that include logging or dashboards should document how operational telemetry maps to verifiable **UN SDG impact estimates** in `docs/TELEMETRY.md` and `docs/SDG-IMPACT.md`.

All exported summaries should follow a portable JSON structure (`sdg-impact-v1`), keeping measured quantities strictly separated from estimated/assumed impacts:

```json
{
  "schema_version": "sdg-impact-v1",
  "kit_id": "<repo-slug>",
  "period_start_utc": "2026-12-23T00:00:00Z",
  "period_end_utc": "2026-12-23T01:00:00Z",
  "sdg_targets": ["7.2", "11.2", "13.2"],
  "measured": {
    "distance_km": 12.4,
    "energy_pack_wh": 118.5,
    "energy_solar_wh": null
  },
  "estimates": {
    "co2e_avoided_g": 3029.4,
    "water_saved_l": null,
    "food_loss_avoided_kg": null,
    "biodiversity_records": null
  },
  "assumptions": {
    "methodology_ref": "docs/TELEMETRY.md",
    "verified": false
  }
}
```

- **Honesty rule:** Never present modeled estimates (`co2e_avoided_g`, `water_saved_l`, `food_loss_avoided_kg`) as certified carbon or impact credits. Always include `verified: false` unless independently audited, and record every emission/baseline factor with its source URL and retrieval date.

---

## 5. Minimum Viable Kit Checklist (v1)

Before publishing a new alternative-energy kit:

- [ ] **Safety review doc (`SAFETY.md`):** Electrical hazards, voltage/current ratings, fire/thermal risks, mechanical loads, and explicit "unreviewed / not certified" disclaimer until reviewed.
- [ ] **Zero-jargon beginner guide (`START-HERE.md`):** Plain-English overview for complete non-engineers with household tools list, 🟢/🟡/🔴 skill badges, 1-click browser/UF2 firmware install option, 1-action steps, Stop-and-Check micro-tests, and a Phone Photo AI-Check prompt before power-on.
- [ ] **Shopkeeper sourcing guide (`SHOPPING-GUIDE.md`):** Parts grouped by real local stores with exact clerk-ready wording and "DO NOT BUY IF..." mistake guards.
- [ ] **SDG impact & lifecycle doc (`docs/SDG-IMPACT.md`):** Maps specific UN SDG sub-targets (not just icons), includes a Do No Significant Harm (DNSH) lifecycle check, and states local affordability & limitations honestly.
- [ ] **Core-only build path:** A builder can filter `BOM.csv` by `category=core` and build a working unit without optional add-ons.
- [ ] **Local sourcing & circularity covered:** Every `core` line in `BOM.csv` has a clear `spec`, `sourcing_tier`, `local_equivalent`, `repairability_note`, `salvage_source`, and `eol_disposal`.
- [ ] **Wiring & power-up checklist:** `docs/WIRING.md` matches the firmware pinout, and `BUILD-GUIDE.md` ends with a safe, step-by-step first power-up test.
- [ ] **Open SDG telemetry (if logging/dashboard exists):** `docs/TELEMETRY.md` documents raw telemetry and the `sdg-impact-v1` summary schema with sourced baseline assumptions.
- [ ] **Automated tests:** Firmware core logic has native unit tests (`pio test -e native`) and dashboard/impact logic has automated tests that run on any PC without hardware attached.
- [ ] **Parametric CAD:** Any 3D-printed parts expose dimensions as parameters at the top of each `.scad` file and specify non-PLA outdoor filament (PETG/ASA).
- [ ] **Web discoverability (if `sim/` or web docs exist):** Crawlable initial HTML (never an empty JS root), `<title>`, `<meta description>`, canonical tag, JSON-LD matching visible text, `robots.txt`, and `sitemap.xml`.

---

## 6. Country Adaptation Checklist

To localize a kit for a new country or region:

1. **Language:** Translate `SAFETY.<lang>.md` and `BUILD-GUIDE.<lang>.md` (mark machine-assisted translations clearly until native-reviewed).
2. **Local regulations:** Add a bullet under Regulatory Flags in `SAFETY.md` noting local power/speed/electrical rules (and flag whether they have been legally verified).
3. **Local BOM check:** Verify that `local_equivalent` items and `salvage_source` pathways are realistic locally and record dated reference prices/currency where helpful.
4. **Grid / climate parameters:** If the kit includes solar, water, or CO2 estimates, document local grid emissions factor, baseline assumptions, and solar irradiance defaults in `docs/TELEMETRY.md` and `docs/SDG-IMPACT.md`.
