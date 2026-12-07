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
3. Current limits. Two different currents; do not mix them up:
   - **Battery current** (from the pack, sets the power drawn): Battery current max = **4.58 A**
     (250 W / 54.6 V full pack), so continuous input power stays at or under 250 W even fully charged.
     The ESP32 also derates its command above 4.58 A measured battery current and latches FAULT
     above 8 A (controller.cpp batteryCurrentLimit / batteryCurrentFault).
   - Battery current max regen: 0 A (no regen in v1; controller regen support UNVERIFIED)
   - **Motor current** (phase current, sets torque): Motor current max: start at 6 A. The ESP32's
     COMM_SET_CURRENT command is motor current, capped at maxMotorCurrent = 6 A (controller.cpp).
     Motor current can exceed battery current at low speed; the battery limit above caps power.
   - Motor current max brake: 0 A for v1 (no regen)
   Temperature cut-offs (General / Motor settings; values are starting points, verify):
   - MOSFET temp cutoff start 70 C, end 85 C (ESP32 mirrors this: derate from 70 C, FAULT at 85 C)
   - Motor temp cutoff start 80 C, end 100 C, if the hub has a temperature sensor (ESP32: derate
     from 80 C, FAULT at 100 C)
   Any nonzero VESC fault code latches FAULT on the ESP32/Pico until power is cycled.
   Set the VESC minimum input voltage (battery cutoff end) *below* 39 V, for example 36 V
   (about 2.8 V/cell), so a flat pack does not raise a VESC under-voltage fault that would
   block the kit's CHARGE path. The firmware still faults at 39 V when not charging.
   Motor temperature: firmware flag IGNORE_MOTOR_TEMP (config.h) defaults to 1 (ignore). Set
   it to 0 when the hub has a motor temperature sensor; otherwise an open or absent sensor
   can trip a false HOT fault.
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
