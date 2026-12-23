# Telemetry line protocol v1 and CO2 estimate

One-way, informational. The ESP32 or Pico 2 sends one line every 500 ms; the optional
Pi Zero 2 W dashboard only reads it. **No safety function depends on this link or on the Linux
board.** Brake cut-off, PAS stop, voltage, temperature and current faults all run on the
microcontroller and the VESC.

## Line format
UART 115200 8N1, 3.3 V. ASCII, NMEA-style checksum (XOR of every byte between `$` and `*`, two
hex digits), ends with `\n`.

```
$EBK,1,<ms>,<state>,<fault>,<speed_dkmh>,<pack_cv>,<batt_ca>,<level>,<motor_ca>,<solar_dv>,<solar_w>*HH
```

| # | Field | Unit | Notes |
|---|---|---|---|
| 0 | `EBK` | | tag |
| 1 | `1` | | protocol version |
| 2 | ms | ms | board uptime |
| 3 | state | | 0 OFF, 1 IDLE, 2 RUN, 3 CHARGE, 4 FAULT |
| 4 | fault | | 0 none, 1 OVER V, 2 UNDER V, 3 NO VESC, 4 SENSOR, 5 VESC FLT, 6 HOT, 7 OVER A |
| 5 | speed | 0.1 km/h | unsigned magnitude (firmware sends fabsf) |
| 6 | pack voltage | 0.01 V | |
| 7 | battery current | 0.01 A | VESC input current |
| 8 | assist level | | 0-5 |
| 9 | motor current command | 0.01 A | |
| 10 | solar (MPPT output) voltage | 0.1 V | from the charge-sense divider; 0 if not fitted |
| 11 | solar power | W | -1 = not measured (v1 has no solar current sensor) |

Example: `$EBK,1,1234,2,0,183,4810,350,3,420,0,-1*HH` (firmware/test and dashboard/tests check it).

## CO2-saved counter: an ESTIMATE
Shown and logged as "CO2 saved (estimate)". It is not measured and not certified.

```
saved_g = km x displaced_share x car_g_per_km  -  Wh_used x grid_share x grid_g_per_Wh
```

| Parameter | Default | Source (loaded 2026-12-07) |
|---|---|---|
| car_g_per_km | 248.5 g/km (400 g/mile) | US EPA, "Greenhouse Gas Emissions from a Typical Passenger Vehicle": "The average passenger vehicle emits about 400 grams of CO2 per mile" (tailpipe, US fleet). https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle |
| grid_g_per_Wh | 0.444 g/Wh (0.444 tCO2e/MWh) | SEMARNAT RENE aviso: interim *2024* national grid factor, to be used for the 2026 COA period through 30 June 2026 (the 2025 factor was not yet published). Re-check the 2025 factor after 30 June 2026. https://www.gob.mx/cms/uploads/attachment/file/1081506/aviso_factor_de_emision_electrico_coa_2026.pdf |
| displaced_share | 1.0 (user-set) | Assumption: share of e-bike km that would otherwise be driven by car. Set it honestly. |
| grid_share | 1.0 (user-set) | Assumption: share of charge energy from the grid. 0 if charged only by solar. |

Limits: the car factor is a US average, not a Mexican one; manufacturing, battery and food
energy are ignored; Wh is pack energy (pack V x battery A), not wall energy (charger losses ignored).
Distance comes from VESC speed, so it is only as good as the pole-pair, gear and wheel settings.

---

## Open SDG Impact Telemetry Summary Schema (`sdg-impact-v1`)

To support cross-kit SDG reporting (see [KIT-TEMPLATE.md](../KIT-TEMPLATE.md) and [SDG-IMPACT.md](SDG-IMPACT.md)) without changing the `$EBK,1` microcontroller UART wire protocol, the optional dashboard exposes a portable JSON summary via [`Ride.sdg_summary()`](../dashboard/co2.py):

```json
{
  "schema_version": "sdg-impact-v1",
  "kit_id": "open-ebike-kit",
  "period_start_utc": "2026-12-23T08:00:00Z",
  "period_end_utc": "2026-12-23T09:00:00Z",
  "sdg_targets": ["7.2", "7.3", "11.2", "12.5", "13.2"],
  "measured": {
    "distance_km": 20.0,
    "energy_pack_wh": 192.0,
    "energy_solar_wh": null
  },
  "estimates": {
    "co2e_avoided_g": 4885.7
  },
  "assumptions": {
    "grid_share": 1.0,
    "displaced_share": 1.0,
    "car_g_per_km": 248.55,
    "grid_g_per_wh": 0.444,
    "methodology_ref": "docs/TELEMETRY.md",
    "verified": false
  }
}
```

- `measured` contains only values directly integrated from telemetry (`distance_km`, `energy_pack_wh`, and `energy_solar_wh` when a solar current sensor is fitted; otherwise `null`).
- `estimates` contains modeled values (`co2e_avoided_g`, which can be negative if `displaced_share` is low and `grid_share` is high).
- `assumptions.verified` MUST remain `false` unless an independent audit verifies the local emission factors and displaced-trip baseline.

