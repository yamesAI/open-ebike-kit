# SPDX-License-Identifier: MIT
"""CO2-saved ESTIMATE. Method and sources: docs/TELEMETRY.md. Not a measured or certified figure."""
from dataclasses import dataclass, field
from typing import Optional

# US EPA: "The average passenger vehicle emits about 400 grams of CO2 per mile" (tailpipe).
# https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle (loaded 2026-12-07)
CAR_G_PER_KM = 400 / 1.609344  # ~248.5 g/km
# SEMARNAT RENE aviso: interim 2024 Mexico grid factor 0.444 tCO2e/MWh = 0.444 g/Wh
# (2026 COA period, through 30 June 2026; re-check the 2025 factor after that date).
# https://www.gob.mx/cms/uploads/attachment/file/1081506/aviso_factor_de_emision_electrico_coa_2026.pdf (loaded 2026-12-07)
GRID_G_PER_WH = 0.444


def estimate_saved_g(km: float, grid_wh: float, car_g_per_km: float = CAR_G_PER_KM,
                     grid_g_per_wh: float = GRID_G_PER_WH, displaced_share: float = 1.0) -> float:
    """Car CO2 avoided for the displaced share of km, minus grid CO2 for the energy used.
    Can be negative. All parameters are user-settable assumptions."""
    return km * displaced_share * car_g_per_km - grid_wh * grid_g_per_wh


@dataclass
class Ride:
    """Integrates distance and pack energy from telemetry samples."""
    grid_share: float = 1.0          # share of charge energy from the grid (solar = 0)
    displaced_share: float = 1.0     # share of km that would otherwise be driven by car
    km: float = 0.0
    wh: float = 0.0
    _last_ms: Optional[int] = field(default=None, repr=False)

    def add(self, ms: int, speed_kmh: float, pack_v: float, battery_a: float) -> None:
        if self._last_ms is not None and ms > self._last_ms:
            dt_h = (ms - self._last_ms) / 3_600_000
            if dt_h < 5 / 3600:      # ignore gaps over 5 s (link lost)
                self.km += abs(speed_kmh) * dt_h
                self.wh += max(pack_v * battery_a, 0.0) * dt_h
        self._last_ms = ms

    def co2_saved_g(self) -> float:
        return estimate_saved_g(self.km, self.wh * self.grid_share, displaced_share=self.displaced_share)
