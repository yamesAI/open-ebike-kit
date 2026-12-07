# SAFETY

**This design needs a qualified review before anyone builds or rides this.** It is unreviewed,
untested on hardware, not certified, and makes no claim of legal compliance anywhere. Build and use
at your own risk.

## Electrical hazards
- A 13S Li-ion pack charges to **54.6 V DC** (4.2 V per cell). Treat it as a hazard: short circuits
  can weld tools, start fires and burn skin. Insulate tools, fit the main fuse first, work with the
  switch off, never work on a charging pack.
- All switches, fuses, relays and converters on the pack side must be DC rated for at least 60 V.
- The controller must be rated above the full-charge voltage with margin for regen and spikes.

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

## Firmware
- The firmware is untested on hardware. First tests with the wheel off the ground.
- Brake switches and pedalling stop drive at once in software, but software can fail: the
  mechanical brakes must always be able to stop the bike with the motor at full power.
