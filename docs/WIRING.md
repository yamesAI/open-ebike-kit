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
  BRL["Brake lever switch L"] -- "GPIO25 to GND when pulled" --> ESP
  BRR["Brake lever switch R"] -- "GPIO26 to GND when pulled" --> ESP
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

Notes
- Signal levels: ESP32 GPIOs are 3.3 V. If the PAS sensor or VESC UART runs at 5 V, add a level
  shifter or divider. Check before connecting.
- Common ground between VESC, buck, ESP32 and sensors.
- The charge sense divider must keep GPIO34 under 3.3 V at the highest MPPT output voltage.
- Charge only through the BMS charge port. The MPPT's own CV setting (54.6 V) is the primary
  limit; the ESP32 CHARGE_EN cut is a second layer, not a replacement.
- Brake switches are normally open (open = not braked): a cut brake wire is not detected. Check
  both levers before every ride; normally-closed switches with a continuity check are a v2 item.
- Pin numbers match firmware/src/config.h.
