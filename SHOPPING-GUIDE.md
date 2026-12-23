# Where to Buy Parts & "Show This to the Shopkeeper" Guide

> Generated from `BOM.csv`. **Start with items marked `CORE` first**—skip `OPTIONAL` items until your basic build works!

## Skill Legend
- 🟢 **Total Beginner Friendly:** Basic household tools, no prior experience needed.
- 🟡 **DIY with Care / Local Shop Help:** Easy to ask a local bike, TV, or solar shop for 15 minutes of help.
- 🔴 **Licensed Pro ONLY:** High voltage, mains AC, or flammable refrigerant—do NOT improvise.

## 🏪 Local Bicycle Repair or E-Bike Shop
*A neighborhood bike mechanic can also install the wheel and check your brakes.*

### [CORE] 48V geared rear hub motor kit (motor in wheel + brake levers) (Qty: 1)
- **Skill level:** 🟡 DIY with Care or Local Bike/Solar Shop Help
- **Show/say to the shopkeeper:** *"Hi, I need **1× Any 48 V 250 W–350 W geared hub wheel (26"/27.5"/700c to match your frame) + NC brake-cut levers or magnetic brake sensors** (spec: `48 V, 250 W class, 26 in`)."*
- **Watch out (Anti-Mistake Guard):** DO NOT buy a normally-open (NO) switch if the plan requires normally-closed (NC)—ask the clerk to verify with a multimeter.
- **Free / low-cost reuse option:** Used e-bike rear wheel or discarded rental e-bike hub (test phase resistance and Hall sensors first)

### [CORE] 48V Li-ion battery pack with smart BMS (Qty: 1)
- **Skill level:** 🔴 Ask a Licensed Pro / Technician to review or install
- **Show/say to the shopkeeper:** *"Hi, I need **1× Local e-bike/solar battery builder 13S (48 V nominal) Li-ion or 15S/16S LiFePO4 pack with matching smart BMS and charger** (spec: `13S, 54.6 V full charge; BMS charge/discharge limits documented; UN 38.3 evidence if shipped`)."*
- **Watch out (Anti-Mistake Guard):** DO NOT buy an unlabeled battery without a documented BMS safety board or matching charger voltage.
- **Free / low-cost reuse option:** Qualified rebuilds using graded second-life EV/LFP cells (never mix unmatched or damaged cells; follow SAFETY.md)

### [CORE] Cadence PAS sensor with magnet disc (Qty: 1)
- **Skill level:** 🟢 Total Beginner Friendly (basic hand tools)
- **Show/say to the shopkeeper:** *"Hi, I need **1× Standard 5–12 magnet Hall-effect e-bike PAS disc + sensor (update PAS_MAGNETS in config.h to match)** (spec: `8 magnets`)."*
- **Watch out (Anti-Mistake Guard):** Double-check the voltage/size number on the label matches the spec before paying.
- **Free / low-cost reuse option:** Any discarded e-bike bottom-bracket PAS ring and Hall pickup

## 🏪 Online Electronics Store or Local Maker / Robotics Shop
*Search online or ask a local university maker space / electronics distributor.*

### [CORE] VESC-class FOC controller (Qty: 1)
- **Skill level:** 🟡 DIY with Care or Local Bike/Solar Shop Help
- **Show/say to the shopkeeper:** *"Hi, I need **1× Any VESC 6 / 75 V+ open-source FOC controller (e.g. Flipsky 75100/75200, MakerX, Spintend) rated >= 60 V with UART** (spec: `Must be rated for 60 V or more (54.6 V full pack plus margin); UART port`)."*
- **Watch out (Anti-Mistake Guard):** DO NOT buy a controller rated under 60 V (a full 48 V pack reaches 54.6 V and will fry lower-rated boards).
- **Free / low-cost reuse option:** Used electric skateboard, e-scooter, or robotics VESC unit (inspect MOSFETs and capacitors before reuse)

### [ALTERNATIVE] VESC-class FOC controller (alternative) (Qty: 1)
- **Skill level:** 🟡 DIY with Care or Local Bike/Solar Shop Help
- **Show/say to the shopkeeper:** *"Hi, I need **1× Any VESC-compatible controller rated 75–84 V (e.g. Flipsky 75100 V2, 75200 Pro)** (spec: `Flipsky 75200 Pro 84 V class (meets the 60 V or more requirement if available)`)."*
- **Watch out (Anti-Mistake Guard):** DO NOT buy a controller rated under 60 V (a full 48 V pack reaches 54.6 V and will fry lower-rated boards).
- **Free / low-cost reuse option:** Second-hand DIY EV or light electric motorcycle controller (bench-test under current-limited supply)

### [OPTIONAL-SOLAR] MPPT solar charge controller (optional) (Qty: 1)
- **Skill level:** 🟡 DIY with Care or Local Bike/Solar Shop Help
- **Show/say to the shopkeeper:** *"Hi, I need **1× Programmable boost MPPT (e.g. CTK-EV300 / MPT-7210A class) set to 54.6 V CV for 13S Li-ion** (spec: `Boost MPPT, CV set to 54.6 V (13S), current <= BMS charge limit`)."*
- **Watch out (Anti-Mistake Guard):** Double-check the voltage/size number on the label matches the spec before paying.
- **Free / low-cost reuse option:** Second-hand off-grid solar or solar-trike gear (re-verify CV setpoint before connecting battery)

### [ALTERNATIVE] Raspberry Pi Pico 2 (RP2350) - alternative to the ESP32 board (item 6) (Qty: 1)
- **Skill level:** 🟢 Total Beginner Friendly (basic hand tools)
- **Show/say to the shopkeeper:** *"Hi, I need **1× Official Raspberry Pi Pico 2 (RP2350) as drop-in alternative to ESP32 (item 6)** (spec: `Pico 2 variant: motor/PAS/brake brain, 3.3 V logic`)."*
- **Watch out (Anti-Mistake Guard):** DO NOT buy a normally-open (NO) switch if the plan requires normally-closed (NC)—ask the clerk to verify with a multimeter.
- **Free / low-cost reuse option:** Reuse from maker/school STEM projects

### [OPTIONAL-DASHBOARD] Raspberry Pi Zero 2 W (optional dashboard) (Qty: 1)
- **Skill level:** 🟢 Total Beginner Friendly (basic hand tools)
- **Show/say to the shopkeeper:** *"Hi, I need **1× Optional: Raspberry Pi Zero 2 W (or any Linux SBC with 3.3 V UART) — skip for simplest build** (spec: `65 x 30 mm; UART on GPIO14/15; informational only`)."*
- **Watch out (Anti-Mistake Guard):** Double-check the voltage/size number on the label matches the spec before paying.
- **Free / low-cost reuse option:** Used single-board computer or older Pi/Orange Pi with 3.3 V UART

## 🏪 Local Hardware, Electrical, or Electronics Shop
*Ask at a general hardware, solar supply, or small electronics/TV repair shop.*

### [CORE] ESP32 dev board (Qty: 1)
- **Skill level:** 🟢 Total Beginner Friendly (basic hand tools)
- **Show/say to the shopkeeper:** *"Hi, I need **1× Any 30-pin or 38-pin ESP32-WROOM-32 DevKit (local electronics shop) — or use Raspberry Pi Pico 2 (item 17)** (spec: `ESP32 (Arduino-ESP32 compatible), 3.3 V logic`)."*
- **Watch out (Anti-Mistake Guard):** DO NOT buy a bare chip without a USB port or pre-soldered pins (unless you own a soldering iron).
- **Free / low-cost reuse option:** Reuse from prior IoT/maker projects or university electronics lab spares

### [CORE] 1.3 in OLED display (Qty: 1)
- **Skill level:** 🟢 Total Beginner Friendly (basic hand tools)
- **Show/say to the shopkeeper:** *"Hi, I need **1× Generic 1.3" SH1106 or 0.96" SSD1306 I2C 128x64 OLED module (update U8g2 constructor if SSD1306)** (spec: `SH1106 128x64, I2C`)."*
- **Watch out (Anti-Mistake Guard):** Double-check the voltage/size number on the label matches the spec before paying.
- **Free / low-cost reuse option:** Salvage from old 3D printer, DIY instrument, or maker project

### [CORE] Momentary push buttons (Qty: 3)
- **Skill level:** 🟢 Total Beginner Friendly (basic hand tools)
- **Show/say to the shopkeeper:** *"Hi, I need **3× 3x weather-resistant momentary tactile switches or generic 3-button motorcycle/e-bike handlebar switch** (spec: `Handlebar remote: UP, DOWN, POWER`)."*
- **Watch out (Anti-Mistake Guard):** Double-check the voltage/size number on the label matches the spec before paying.
- **Free / low-cost reuse option:** Old motorcycle/scooter handlebar switch pods or scrap appliance tactile buttons

### [CORE] DC-DC buck converter for the logic board (Qty: 1)
- **Skill level:** 🟡 DIY with Care or Local Bike/Solar Shop Help
- **Show/say to the shopkeeper:** *"Hi, I need **1× Isolated or non-isolated 48–72 V to 5 V (>= 1 A) DC-DC buck module (or VESC 5 V rail if current-rated)** (spec: `Input >= 60 V, output 5 V, for the ESP32 or Pico 2 only (not the Pi Zero)`)."*
- **Watch out (Anti-Mistake Guard):** DO NOT buy a bare chip without a USB port or pre-soldered pins (unless you own a soldering iron).
- **Free / low-cost reuse option:** 48 V telecom/PoE equipment or discarded e-bike/e-scooter DC-DC converters (verify >= 60 V input rating)

### [CORE] Main fuse and holder (Qty: 1)
- **Skill level:** 🔴 Ask a Licensed Pro / Technician to review or install
- **Show/say to the shopkeeper:** *"Hi, I need **1× 15 A 60 V+ DC MIDI/ANL/solar cartridge fuse + inline holder or >= 60 V DC circuit breaker (from solar/EV electrical shop)** (spec: `DC rated >= 60 V; example 15 A (reference figure, needs a qualified review)`)."*
- **Watch out (Anti-Mistake Guard):** DO NOT buy a standard 12 V / 32 V car blade fuse—it can arc and fail on 48 V DC.
- **Free / low-cost reuse option:** Decommissioned solar combiner boxes or EV battery disconnects (verify DC rating)

### [CORE] Main DC switch or anti-spark switch (Qty: 1)
- **Skill level:** 🟢 Total Beginner Friendly (basic hand tools)
- **Show/say to the shopkeeper:** *"Hi, I need **1× 60 V+ DC isolator switch, solar DC MCB, or VESC anti-spark switch rated >= 60 V** (spec: `DC rated >= 60 V`)."*
- **Watch out (Anti-Mistake Guard):** Double-check the voltage/size number on the label matches the spec before paying.
- **Free / low-cost reuse option:** Surplus solar PV DC isolators or scrap industrial control panels (verify >= 60 V DC rating)

### [OPTIONAL-SOLAR] Charge-enable relay or MOSFET module (optional) (Qty: 1)
- **Skill level:** 🟢 Total Beginner Friendly (basic hand tools)
- **Show/say to the shopkeeper:** *"Hi, I need **1× 60 V+ DC normally-open solid-state relay or N-channel MOSFET switch module + 10 kOhm pull-down resistor** (spec: `Default-off (normally open); 10 k pull-down on the CHARGE_EN / gate input; DC rated >= 60 V`)."*
- **Watch out (Anti-Mistake Guard):** Double-check the voltage/size number on the label matches the spec before paying.
- **Free / low-cost reuse option:** Industrial automation SSRs or solar disconnect boards (verify >= 60 V DC rating)

### [CORE] Voltage divider resistors (Qty: 1)
- **Skill level:** 🟢 Total Beginner Friendly (basic hand tools)
- **Show/say to the shopkeeper:** *"Hi, I need **1× Standard 1/4 W 1% metal-film resistors from any electronics shop (e.g. 100 kOhm / 4.7 kOhm for ~55 V -> < 2.5 V)** (spec: `Charger-present sense to ESP32 ADC (scale to < 3.3 V)`)."*
- **Watch out (Anti-Mistake Guard):** DO NOT buy a bare chip without a USB port or pre-soldered pins (unless you own a soldering iron).
- **Free / low-cost reuse option:** Any discarded consumer electronics PCB (measure value and tolerance before reuse)

### [CORE] Wiring and connectors (Qty: 1)
- **Skill level:** 🔴 Ask a Licensed Pro / Technician to review or install
- **Show/say to the shopkeeper:** *"Hi, I need **1× 2.0–2.5 mm2 (14 AWG) flexible copper wire, XT60 / Anderson Powerpole connectors, 22–26 AWG signal wire, heat shrink** (spec: `Example: 14 AWG (~2.1 mm2) silicone battery leads < 1 m; XT60-class connectors; 22-26 AWG signals (reference figures, needs a qualified review)`)."*
- **Watch out (Anti-Mistake Guard):** DO NOT buy a standard 12 V / 32 V car blade fuse—it can arc and fail on 48 V DC.
- **Free / low-cost reuse option:** Heavy-gauge copper wire from scrap appliances, UPS units, or solar offcuts (verify gauge and insulation)

### [OPTIONAL-DASHBOARD] Small display for the Pi Zero 2 W (optional) (Qty: 1)
- **Skill level:** 🟢 Total Beginner Friendly (basic hand tools)
- **Show/say to the shopkeeper:** *"Hi, I need **1× Any small SPI or mini-HDMI display (optional dashboard only)** (spec: `mini-HDMI or SPI screen`)."*
- **Watch out (Anti-Mistake Guard):** Double-check the voltage/size number on the label matches the spec before paying.
- **Free / low-cost reuse option:** Old compact display module or repurposed smartphone over local Wi-Fi dashboard

### [OPTIONAL-DASHBOARD] microSD card (optional dashboard) (Qty: 1)
- **Skill level:** 🟢 Total Beginner Friendly (basic hand tools)
- **Show/say to the shopkeeper:** *"Hi, I need **1× Any 16 GB+ Class 10 microSD card (local retail)** (spec: `for Raspberry Pi OS`)."*
- **Watch out (Anti-Mistake Guard):** Double-check the voltage/size number on the label matches the spec before paying.
- **Free / low-cost reuse option:** Reuse surplus phone/camera microSD card (test with f3/h2testw first)

### [OPTIONAL-DASHBOARD] DC-DC buck converter for the Pi Zero 2 W (required if the dashboard is fitted) (Qty: 1)
- **Skill level:** 🟢 Total Beginner Friendly (basic hand tools)
- **Show/say to the shopkeeper:** *"Hi, I need **1× Dedicated 48–72 V to 5 V (>= 2 A) DC-DC buck converter (must be separate from item 9)** (spec: `Input >= 60 V, output 5 V, >= 1.5 A recommended; separate from item 9`)."*
- **Watch out (Anti-Mistake Guard):** DO NOT buy a bare chip without a USB port or pre-soldered pins (unless you own a soldering iron).
- **Free / low-cost reuse option:** Scrap 48 V telecom/PoE DC-DC converters (verify >= 60 V input and >= 1.5 A output)

## 🏪 Local 3D Printing Shop, FabLab, or Hardware Store Alternative
*Bring the .stl file on a USB stick and ask for outdoor PETG or ASA plastic (not PLA).*

### [CORE] Printed mounts (Qty: 1)
- **Skill level:** 🟢 Total Beginner Friendly (basic hand tools)
- **Show/say to the shopkeeper:** *"Hi, I need **1× Local 3D printing service (PETG/ASA) or simple hand-fabricated aluminum/PVC brackets** (spec: `cad/*.scad (PETG or ASA suggested)`)."*
- **Watch out (Anti-Mistake Guard):** DO NOT print outdoor or heat-exposed mounts in PLA plastic—it softens in the sun. Ask for PETG or ASA.
- **Free / low-cost reuse option:** Bend brackets from scrap aluminum sheet, bicycle inner-tube shims, or recycled HDPE/PVC pipe
