# SAFETY

**This design needs a qualified review before anyone builds or rides this.** It is unreviewed,
untested on hardware, not certified, and makes no claim of legal compliance anywhere. Build and use
at your own risk.

## Electrical hazards
- A 13S Li-ion pack charges to **54.6 V DC** (4.2 V per cell). Treat it as a hazard: short circuits
  can weld tools, start fires and burn skin. Insulate tools, fit the main fuse first, work with the
  switch off, never work on a charging pack.
- All switches, fuses, relays and converters on the pack side must be DC rated for at least 60 V.
- The controller must be rated for 60 V or more (54.6 V full pack plus margin for regen and spikes).
- Fuse, wire and connectors: reference figures (example only, **needs a qualified review**): battery current
  is capped at 4.58 A (250 W / 54.6 V). Example: main fuse 15 A with a DC voltage rating of at least
  60 V (many common automotive blade fuses are rated only 32 V DC: not suitable); battery leads
  14 AWG (about 2.1 mm2) silicone wire for runs under 1 m; XT60-class connectors (check the maker's
  continuous rating is well above the fuse); signal wires 22-26 AWG. Rule: operating current < fuse
  <= BMS continuous discharge rating, and fuse < the wire's and connector's current rating. Never
  size the fuse or wire for the controller's 100 A class rating.
- Power limit: battery current is capped at 4.58 A, so input power stays at or under 250 W at
  54.6 V. Set it in VESC Tool; the ESP32 limit is a second layer only.

## Lithium pack and fire
- Use cells and a BMS from a traceable source. The BMS must have over-charge, over-discharge,
  over-current and short-circuit protection. Never bypass it.
- Charge only with the matching charger or an MPPT set to 54.6 V CV and a current no higher than the
  BMS charge limit, on a non-flammable surface, attended, away from exits and sleeping areas.
- Stop using a pack that is swollen, hot, smells, leaks, or has been crashed or soaked.
- Store and charge at room temperature. Keep a fire plan: a lithium fire may reignite; call
  emergency services.
- Shipping a pack: lithium batteries need UN 38.3 test evidence (e.g. US 49 CFR 173.185). Needs a
  qualified review.

## Regulatory flags (not advice; needs a qualified review)
- **EN 15194** (EU EPAC) is used as a reference only: 250 W continuous rated power, assist reduced
  and cut at 25 km/h or sooner when the rider stops pedalling. Its scope reads "up to and including
  48 V d.c."; a 13S pack is 48 V nominal but 54.6 V full, so whether it fits is an open question.
- **Mexico**: rules for e-bikes and conversion kits have not been checked. To be checked.
- US, Brazil and other regions: see the research brief; each needs a qualified review.
- No throttle and no regen in v1.

## Mechanical
- Hub motors exert torque on the dropouts: use torque arms, and check the frame and dropouts suit a
  motor. Check brakes are good enough for the added weight and speed.
- Mounts printed from cad/ are not load-tested. Do not use printed parts for structural loads.
  Print in PETG or ASA (not PLA: it softens in sun and near a hot controller). The controller box
  carries only the controller; it is not a structural part.

## Firmware
- Safety-critical cut-offs never depend on the optional Raspberry Pi Zero 2 W (Linux) dashboard.
  It only reads a one-way telemetry line; all cut-offs run on the ESP32 or Pico 2 and the VESC.
  The "CO2 saved" figure it shows is an estimate (docs/TELEMETRY.md).
- The firmware is untested on hardware. First tests with the wheel off the ground.
- Brake switches are normally-closed and cut drive at once: an open wire or unplugged lever
  reads as braking (0 A). Stopping pedalling cuts drive within about half a second. Cut-offs are
  in software, but software can fail: the mechanical brakes must always be able to stop the bike
  with the motor at full power. A hardware watchdog on the ESP32 or Pico 2 resets the board if
  the main loop stalls; the VESC app timeout is a second layer.
- Set IGNORE_MOTOR_TEMP=0 if a motor temperature sensor is fitted (config.h; the default is 1
  for this BOM) and enable the VESC motor-temp cutoff.
