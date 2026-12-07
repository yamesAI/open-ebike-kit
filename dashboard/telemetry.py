# SPDX-License-Identifier: MIT
"""Parser for the $EBK telemetry line (docs/TELEMETRY.md)."""
from dataclasses import dataclass
from typing import Optional

STATES = ["OFF", "IDLE", "RUN", "CHARGE", "FAULT"]
FAULTS = ["", "OVER V", "UNDER V", "NO VESC", "SENSOR", "VESC FLT", "HOT", "OVER A"]


@dataclass
class Sample:
    ms: int
    state: str
    fault: str
    speed_kmh: float
    pack_v: float
    battery_a: float
    level: int
    motor_a: float
    solar_v: float
    solar_w: Optional[float]  # None = not measured


def checksum(body: str) -> int:
    c = 0
    for ch in body.encode("ascii"):
        c ^= ch
    return c


def parse(line: str) -> Optional[Sample]:
    """Return a Sample, or None for anything malformed (bad framing, checksum, version, fields)."""
    line = line.strip()
    if not line.startswith("$") or "*" not in line:
        return None
    body, _, cs = line[1:].rpartition("*")
    try:
        if int(cs, 16) != checksum(body):
            return None
        f = body.split(",")
        if len(f) != 12 or f[0] != "EBK" or f[1] != "1":
            return None
        state, fault = int(f[3]), int(f[4])
        if not (0 <= state < len(STATES)) or not (0 <= fault < len(FAULTS)):
            return None
        solar_w = int(f[11])
        return Sample(
            ms=int(f[2]), state=STATES[state], fault=FAULTS[fault],
            speed_kmh=int(f[5]) / 10, pack_v=int(f[6]) / 100, battery_a=int(f[7]) / 100,
            level=int(f[8]), motor_a=int(f[9]) / 100, solar_v=int(f[10]) / 10,
            solar_w=None if solar_w < 0 else float(solar_w),
        )
    except ValueError:
        return None
