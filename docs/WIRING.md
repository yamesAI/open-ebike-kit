# Wiring diagram (v1)

Reference only. **Needs a qualified review before power is applied.**

Fuse, wire and connectors: reference figures (example only, **needs a qualified review**): battery current
is capped at 4.58 A (250 W / 54.6 V). Example: main fuse 15 A with a DC voltage rating of at least
60 V (many common automotive blade fuses are rated only 32 V DC: not suitable); battery leads
14 AWG (about 2.1 mm2) silicone wire for runs under 1 m; XT60-class connectors (check the maker's
continuous rating is well above the fuse); signal wires 22-26 AWG. Rule: operating current < fuse
<= BMS continuous discharge rating, and fuse < the wire's and connector's current rating. Never
size the fuse or wire for the controller's 100 A class rating.

```mermaid
flowchart LR
  subgraph PACK["13S Li-ion pack (54.6 V full / ~39 V empty)"]
    CELLS["Cells 13S"] --- BMS["BMS (charge + discharge FETs)"]
  end
  BMS -- "B+ / B-" --> FUSE["Main fuse (DC >= 60 V)"]
  FUSE --> SW["Main switch / anti-spark (DC >= 60 V)"]
  SW -- "V+ / GND" --> VESC["VESC-class controller\n(unmodified GPL firmware)"]
  VESC -- "Phase A/B/C" --> MOTOR["Geared rear hub motor\n48 V ~250 W"]
  MOTOR -- "Hall 5-wire: 5V, GND, H1, H2, H3\n(+ temp if present)" --> VESC
  SW -- "V+ / GND" --> BUCK["DC-DC buck\n60 V in -> 5 V out"]
  BUCK -- "5V / GND" --> ESP["ESP32 logic board (MIT)"]
  VESC -- "UART TX -> GPIO16 (RX2)\nUART RX <- GPIO17 (TX2)\nGND common, 115200 baud" --- ESP
  PAS["Cadence PAS, 8 magnets\n(5 V/GND/signal)"] -- "signal -> GPIO27" --> ESP
  BRL["Brake NC L: closed to GND when released;\nopen or unplugged = brake"] -- "GPIO25" --> ESP
  BRR["Brake NC R"] -- "GPIO26" --> ESP
  BTN["Remote: UP GPIO32, DOWN GPIO33,\nPOWER GPIO14 (to GND)"] --> ESP
  ESP -- "I2C SDA GPIO21, SCL GPIO22, 3V3, GND" --> OLED["1.3 in OLED SH1106"]
  subgraph SOLAR["Optional solar charging"]
    PV["Solar panel"] --> MPPT["Boost MPPT\nCV 54.6 V, I <= BMS charge limit"]
    MPPT --> REL["Charge relay / MOSFET\n(DC >= 60 V)"]
  end
  REL -- "charge port" --> BMS
  ESP -- "GPIO13 CHARGE_EN" --> REL
  MPPT -- "divider -> GPIO34 (sense, < 3.3 V)" --> ESP
```

## Raspberry Pi variant

Same power stage as above. The Pico 2 replaces the ESP32 one-for-one (pins in firmware/src/config.h).
The Pi Zero 2 W dashboard is optional and only listens.

```mermaid
flowchart LR
  BUCK["DC-DC buck 5 V\n(item 9: ESP32 / Pico 2 only)"] -- "5V / GND" --> PICO["Pico 2 (RP2350)\nmotor/PAS/brake brain (MIT)"]
  BUCK2["Separate 5 V buck\n(item 21, >= 1.5 A)\nDo not share with item 9"] -- "5V / GND" --> PIZ["Pi Zero 2 W (optional)\ndashboard + ride log"]
  PICO -- "UART0: GP0 TX -> VESC RX, GP1 RX <- VESC TX\nGND common, 115200" --- VESC["VESC-class controller"]
  PAS["Cadence PAS"] -- "GP2" --> PICO
  BR["Brake NC L/R: closed to GND when released;\nopen or unplugged = brake"] -- "GP6 / GP7" --> PICO
  BTN["UP GP8, DOWN GP9, POWER GP10"] --> PICO
  PICO -- "I2C0 GP20 SDA, GP21 SCL" --> OLED["1.3 in OLED SH1106"]
  MPPT["MPPT output divider"] -- "GP26 / ADC0 (< 3.3 V)" --> PICO
  PICO -- "GP15 CHARGE_EN" --> REL["Charge relay / MOSFET"]
  PICO -- "UART1 GP4 TX -> Pi GPIO15 RXD (pin 10)\nGND common, one-way telemetry" --> PIZ
  PIZ --> SCR["Small screen (optional)"]
```

- **Safety-critical cut-offs never depend on the Linux board.** Brake, PAS stop, voltage,
  temperature and current faults run on the Pico (or ESP32) and the VESC. The Pi Zero 2 W gets a
  one-way telemetry line (docs/TELEMETRY.md); its TX pin is not connected to the Pico.
- Pico 2 and Pi Zero 2 W GPIOs are 3.3 V, not 5 V tolerant: level-shift any 5 V signal.
- The Pi Zero 2 W has its own 5 V regulator (BOM item 21). Do not feed it from the ESP32/Pico
  buck (item 9): a Pi boot surge or fault on a shared rail can reset the motor-control board.
- CHARGE_EN (ESP32 GPIO13 / Pico GP15) needs a 10 k pull-down at the relay or MOSFET input, and
  a default-off (normally open) relay, so the charge path stays open at power-up and reset.


Notes
- Signal levels: ESP32 GPIOs are 3.3 V. If the PAS sensor or VESC UART runs at 5 V, add a level
  shifter or divider. Check before connecting.
- Common ground between the VESC, the logic-board buck (BOM item 9), the Pi Zero 5 V buck (BOM item 21), the ESP32 or Pico 2, the Pi Zero 2 W, and the sensors.
- The charge sense divider must keep GPIO34 under 3.3 V at the highest MPPT output voltage.
- Charge only through the BMS charge port. The MPPT's own CV setting (54.6 V) is the primary
  limit; the ESP32 CHARGE_EN cut is a second layer, not a replacement.
- Brake switches are normally-closed (closed to GND when the lever is released, INPUT_PULLUP).
  An open wire or unplugged lever reads as braking and commands 0 A. Check both levers before every ride.
- Pin numbers match firmware/src/config.h.
