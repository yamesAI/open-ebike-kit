# SPDX-License-Identifier: MIT
"""Pi Zero 2 W dashboard: reads $EBK telemetry from UART, shows a text dashboard, logs a ride CSV.
Informational only: every safety cut-off runs on the ESP32/Pico, never here.

    python3 dash.py --port /dev/serial0 --log rides/ --grid-share 1.0 --displaced-share 1.0
"""
import argparse
import csv
import os
import sys
import time

from co2 import Ride
from telemetry import parse

FIELDS = ["ms", "state", "fault", "speed_kmh", "pack_v", "battery_a", "level", "motor_a",
          "solar_v", "solar_w", "km", "wh", "co2_saved_g_estimate"]


def render(s, ride) -> str:
    solar = "n/a" if s.solar_w is None else f"{s.solar_w:.0f} W"
    return (f"\x1b[2J\x1b[H"
            f"{s.speed_kmh:5.1f} km/h   PAS {s.level}   {s.state} {s.fault}\n"
            f"Battery {s.pack_v:5.2f} V  {s.battery_a:5.2f} A\n"
            f"Solar   {s.solar_v:5.1f} V  {solar}\n"
            f"Ride    {ride.km:6.2f} km  {ride.wh:6.1f} Wh\n"
            f"CO2 saved (estimate) {ride.co2_saved_g() / 1000:6.2f} kg\n")


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", default="/dev/serial0")
    ap.add_argument("--baud", type=int, default=115200)
    ap.add_argument("--log", default="rides")
    ap.add_argument("--grid-share", type=float, default=1.0)
    ap.add_argument("--displaced-share", type=float, default=1.0)
    a = ap.parse_args(argv)

    import serial  # pyserial; imported here so tests do not need it

    os.makedirs(a.log, exist_ok=True)
    path = os.path.join(a.log, time.strftime("ride-%Y%m%d-%H%M%S.csv"))
    ride = Ride(grid_share=a.grid_share, displaced_share=a.displaced_share)
    with serial.Serial(a.port, a.baud, timeout=1) as port, open(path, "w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(FIELDS)
        while True:
            s = parse(port.read_until(expected=b"\n", size=128).decode("ascii", "replace"))
            if s is None:
                continue
            ride.add(s.ms, s.speed_kmh, s.pack_v, s.battery_a)
            w.writerow([s.ms, s.state, s.fault, s.speed_kmh, s.pack_v, s.battery_a, s.level,
                        s.motor_a, s.solar_v, "" if s.solar_w is None else s.solar_w,
                        round(ride.km, 4), round(ride.wh, 2), round(ride.co2_saved_g(), 1)])
            fh.flush()
            sys.stdout.write(render(s, ride))
            sys.stdout.flush()


if __name__ == "__main__":
    sys.exit(main())
