# VESC Tool configuration notes (v1)

**Every value here must be verified on the real hardware. None are tested.** Use the VESC firmware
and VESC Tool as published by their project (GPL v3), unmodified. We ship none of their code.

1. Firmware: flash the controller with the official VESC firmware for its hardware version via VESC
   Tool. Confirm the controller's voltage rating covers a 54.6 V pack with margin for spikes (the
   research brief notes a 60 V-max model leaves little margin; prefer a higher-rated one).
2. Motor detection (FOC support on the chosen controller is UNVERIFIED: its shop listing does not
   state FOC or regen; confirm in VESC Tool / the maker's docs, else use BLDC mode): Motor Settings > FOC > run the setup wizard with the wheel off the ground.
   Choose hall sensors if the hub has them (enable hall detection). Note the motor pole pairs and
   enter them in firmware/src/config.h (MOTOR_POLE_PAIRS). For a geared hub also set HUB_GEAR_RATIO.
3. Current limits for a ~250 W class build (starting points, adjust to the motor and BMS):
   - Battery current max: about 6 A (250 W / ~42 V)
   - Battery current max regen: 0 A (no regen in v1; controller regen support UNVERIFIED)
   - Motor current max: low enough that battery current stays within the line above; start low
   - Motor current max brake: 0 A for v1 (no regen)
   - The ESP32 also caps the commanded current (Config.maxCurrent = 6 A in controller.cpp).
4. Battery cut-offs for 13S Li-ion:
   - Battery type: Li-ion, cells in series: 13
   - Battery voltage cut-off start: about 41.6 V (3.2 V/cell); cut-off end: about 39.0 V (3.0 V/cell)
   - Absolute max input voltage per controller spec; full charge is 54.6 V (4.2 V/cell)
   - The BMS remains the final low-voltage cut.
5. App settings: App to use = UART. Baud rate 115200. Disable PPM/ADC apps (no throttle in v1).
   Set the app timeout (e.g. 0.5 s, brake current 0) so the motor stops if the ESP32 goes silent;
   the firmware sends COMM_SET_CURRENT every 50 ms.
6. PAS: handled by the ESP32 (cadence sensor on GPIO27). Do not enable the VESC's own PAS app.
7. Speed: the ESP32 tapers assist from 22 km/h to zero at 25 km/h (EU EPAC reference). The
   speed comes from VESC rpm; set wheel circumference and pole pairs correctly or it will be wrong.
8. Write and read back the configuration, then test with the wheel off the ground first.
