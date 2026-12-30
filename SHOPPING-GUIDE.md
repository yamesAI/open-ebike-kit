# Where to Buy Parts & "Show This to the Shopkeeper" Guide

> Generated from `BOM.csv`. **Start with items marked `CORE` first**—skip `OPTIONAL` items until your basic build works!

## Skill Legend
- 🟢 **Total Beginner Friendly:** Basic household tools, no prior experience needed.
- 🟡 **DIY with Care / Local Shop Help:** Easy to ask a local bike, TV, or solar shop for 15 minutes of help.
- 🔴 **Licensed Pro ONLY:** High voltage (`54.6 V DC`), lithium packs, or DC fuse/wire sizing—do NOT improvise.

---

## Printable "Show This to the Shopkeeper" Quick Cards (`EN / ES / FR`)

Print these 4 counter cards or show them on your phone at real neighborhood shops. Every card lists `[CORE]` items first (skip `[OPTIONAL]` solar/dashboard items until your base bike rides safely).

### Card 1 · 🏪 Local Bicycle Repair or E-Bike Shop 🟡 / 🔴

#### English
> **Hello! I am converting a regular pedal bicycle into a 48 V, 250 W pedal-assist e-bike. I need:**
> 1. One **48 V 250 W–350 W geared rear hub motor wheel** (matching my rim size: `26"` / `27.5"` / `700c`) + steel **torque arms**.
> 2. One pair of **Normally-Closed (NC) brake-cut levers** (or magnetic NC brake sensors) — closed to ground when released.
> 3. One **cadence PAS (Pedal Assist Sensor) magnet disc + Hall sensor** (`5–12` magnets).
> 4. One **sealed 48 V (13S) Li-ion battery pack (`54.6 V` full charge)** (or 15S/16S LiFePO4 pack) with a **documented smart BMS** and matching charger.
>
> **❌ DO NOT BUY IF:** The brake levers are **Normally-Open (NO)** instead of **Normally-Closed (NC)** (unplugged brake wires MUST stop the motor!), the battery has **no documented BMS safety board** or mismatched charger voltage, or you skip **torque arms** on aluminum dropouts.

#### Español (Taller de Bicicletas / Tienda de E-Bikes)
> **Hola, estoy convirtiendo una bicicleta común en una bicicleta eléctrica con asistencia al pedaleo de 48 V y 250 W. Necesito:**
> 1. Una **rueda trasera con motor de cubo con engranes de 48 V 250 W–350 W** (del tamaño de mi rin: `26"` / `27,5"` / `700c`) + **brazos de torsión (*torque arms*)** de acero.
> 2. Un par de **palancas de freno con corte Normalmente Cerradas (NC)** (o sensores magnéticos NC).
> 3. Un **sensor de cadencia PAS con disco de imanes** (`5–12` imanes).
> 4. Una **batería sellada de litio de 48 V (13S, `54,6 V` carga completa)** (o LiFePO4 15S/16S) con **BMS inteligente documentado** y su cargador correspondiente.
>
> **❌ NO COMPRAR SI:** Los interruptores de freno son **Normalmente Abiertos (NO)** en lugar de **Normalmente Cerrados (NC)**, la batería no tiene **BMS documentado** ni cargador exacto de `54,6 V`, o faltan los **brazos de torsión**.

#### Français (Atelier Vélo / Magasin Vélo Électrique)
> **Bonjour, je convertis un vélo classique en vélo à assistance électrique 48 V, 250 W. Il me faut :**
> 1. Une **roue arrière à moteur-moyeu à engrenages 48 V 250 W–350 W** (à la taille de ma jante : `26"` / `27,5"` / `700c`) + **bras de couple (*torque arms*)** en acier.
> 2. Une paire de **leviers de frein à coupure Normalement Fermés (NF/NC)** (ou capteurs magnétiques NF).
> 3. Un **capteur de cadence PAS avec disque aimanté** (`5–12` aimants).
> 4. Une **batterie scellée 48 V (13S, `54,6 V` pleine charge)** (ou LiFePO4 15S/16S) avec **BMS intelligent documenté** et chargeur adapté.
>
> **❌ NE PAS ACHETER SI :** Les contacteurs de frein sont **Normalement Ouverts (NO)** au lieu de **Normalement Fermés (NF/NC)**, la batterie n'a **pas de BMS documenté** ni le bon chargeur `54,6 V`, ou il manque les **bras de couple**.

---

### Card 2 · 🏪 Solar, EV & Electrical Supply Shop 🔴 / 🟡

#### English
> **Hello! I need 60 V+ DC safety and power parts for a 48 V (`54.6 V` full) e-bike (capped at `4.58 A` / `250 W`):**
> 1. One **`15 A` main fuse + inline holder rated `≥ 60 V DC`** (MIDI, ANL, solar cartridge fuse, or `≥ 60 V DC` circuit breaker).
> 2. One **main DC disconnect / isolator switch or anti-spark switch rated `≥ 60 V DC`**.
> 3. One **48–72 V to `5 V` (`≥ 1 A`) DC-DC buck converter** (input rated `≥ 60 V DC`) for the logic board. *(Buy a second separate `≥ 2 A` buck converter if adding the optional Pi Zero dashboard!)*
> 4. Flexible **`14 AWG` (`2.0–2.5 mm²`) silicone copper wire** (`< 1 m`), **`XT60` or Anderson Powerpole connectors**, `22–26 AWG` signal wire, and heat-shrink tubing.
> 5. *(Optional solar add-on):* One **programmable boost MPPT controller (`54.6 V` CV)** + one **Normally-Open `≥ 60 V DC` solid-state relay / MOSFET + `10 kΩ` pull-down resistor**.
>
> **❌ DO NOT BUY IF:** They hand you a standard **12 V / `32 V DC` automotive blade fuse** (can sustain a fire arc at `54.6 V DC`!), a switch/buck converter rated under **`60 V DC`**, or thin speaker wire instead of `14 AWG` (`~2.1 mm²`) copper leads.

#### Español (Tienda Solar, Vehículos Eléctricos o Eléctrica)
> **Hola, necesito componentes de seguridad de `≥ 60 V CC` para una bicicleta eléctrica de 48 V (`54,6 V` carga completa, limitada a `4,58 A` / `250 W`):**
> 1. Un **fusible principal de `15 A` + portafusible clasificado para `≥ 60 V CC`** (tipo MIDI, ANL, cartucho solar o interruptor termomagnético de `≥ 60 V CC`).
> 2. Un **interruptor seccionador principal de CC o interruptor antichispa de `≥ 60 V CC`**.
> 3. Un **convertidor reductor DC-DC de 48–72 V a `5 V` (`≥ 1 A`, entrada `≥ 60 V CC`)** para la placa lógica. *(Compre un segundo convertidor independiente `≥ 2 A` si agrega el panel Pi Zero).*
> 4. **Cable de cobre siliconado `14 AWG` (`2,0–2,5 mm²`)** (`< 1 m`), **conectores `XT60` o Anderson Powerpole**, cable de señal `22–26 AWG` y termorretráctil.
> 5. *(Opcional solar):* **Controlador boost MPPT programable (`54,6 V` CV)** + **relé de estado sólido / MOSFET Normalmente Abierto `≥ 60 V CC` + resistencia `10 kΩ`**.
>
> **❌ NO COMPRAR SI:** Le ofrecen un **fusible automotriz de cuchilla de 12 V / `32 V CC`** (puede hacer arco eléctrico a `54,6 V CC`), un interruptor/convertidor menor a **`60 V CC`**, o cable delgado en vez de cobre `14 AWG`.

#### Français (Magasin Solaire, VE ou Fournitures Électriques)
> **Bonjour, il me faut des composants de sécurité `≥ 60 V CC` pour un vélo électrique 48 V (`54,6 V` plein, limité à `4,58 A` / `250 W`) :**
> 1. Un **fusible principal `15 A` + porte-fusible homologué `≥ 60 V CC`** (MIDI, ANL, cartouche solaire ou disjoncteur `≥ 60 V CC`).
> 2. Un **interrupteur sectionneur CC principal ou interrupteur anti-étincelle `≥ 60 V CC`**.
> 3. Un **convertisseur abaisseur DC-DC 48–72 V vers `5 V` (`≥ 1 A`, entrée `≥ 60 V CC`)** pour la carte logique. *(Prenez un second convertisseur séparé `≥ 2 A` pour le tableau de bord Pi Zero optionnel).*
> 4. **Câble cuivre silicone `14 AWG` (`2,0–2,5 mm²`)** (`< 1 m`), **connecteurs `XT60` ou Anderson Powerpole**, fils de signal `22–26 AWG` et gaine thermorétractable.
> 5. *(Option solaire) :* **Régulateur boost MPPT programmable (`54,6 V` CV)** + **relais statique / MOSFET Normalement Ouvert `≥ 60 V CC` + résistance `10 kΩ`**.
>
> **❌ NE PAS ACHETER SI :** On vous donne un **fusible à lame automobile 12 V / `32 V CC`** (risque d'arc électrique à `54,6 V CC` !), un interrupteur ou convertisseur sous **`60 V CC`**, ou du fil fin à la place du `14 AWG`.

---

### Card 3 · 🏪 Electronics, Maker & Robotics Shop 🟢 / 🟡

#### English
> **Hello! I need the open-source controller and logic parts for a 48 V e-bike:**
> 1. One **open-source VESC-class FOC motor controller rated `≥ 60 V` (ideally `75 V–84 V`, e.g. Flipsky 75100/75200, MakerX, Spintend) with a UART port**.
> 2. One **ESP32-WROOM-32 DevKit (with USB & pre-soldered pins)** OR one **Raspberry Pi Pico 2 (`RP2350`)** + a **USB data cable**.
> 3. One **`1.3"` `SH1106` (or `0.96"` `SSD1306`) I2C `128×64` OLED display** + **3× weather-resistant momentary push buttons** (`UP`, `DOWN`, `POWER`).
> 4. **1/4 W 1% metal-film voltage-divider resistors** (`100 kΩ` + `4.7 kΩ`) to sense charger presence safely below `3.3 V`.
> 5. *(Optional dashboard only):* **Raspberry Pi Zero 2 W** + `16 GB+` Class 10 microSD + small mini-HDMI/SPI display.
>
> **❌ DO NOT BUY IF:** The VESC controller is rated **under `60 V`** (e.g. a 12S / 50 V board — a `54.6 V` pack will destroy it!), the ESP32 is a bare chip with no USB port/pins, or the USB cable is charge-only.

#### Español (Tienda de Electrónica, Robótica o Maker)
> **Hola, necesito el controlador y la electrónica lógica para una bicicleta eléctrica open-source de 48 V:**
> 1. Un **controlador FOC compatible con VESC clasificado para `≥ 60 V` (ideal `75–84 V`, p. ej. Flipsky 75100/75200, MakerX) con puerto UART**.
> 2. Una placa **ESP32-WROOM-32 DevKit (con USB y pines soldados)** o **Raspberry Pi Pico 2 (`RP2350`)** + **cable USB de datos**.
> 3. Una **pantalla OLED I2C `128×64` de `1,3"` (`SH1106`) o `0,96"` (`SSD1306`)** + **3 botones pulsadores momentáneos** resistentes al clima (`UP`, `DOWN`, `POWER`).
> 4. **Resistencias de película metálica 1/4 W 1 %** (`100 kΩ` + `4,7 kΩ`) para divisor de voltaje `< 3,3 V`.
> 5. *(Solo panel opcional):* **Raspberry Pi Zero 2 W** + microSD `16 GB+` Clase 10 + pantalla pequeña mini-HDMI/SPI.
>
> **❌ NO COMPRAR SI:** El controlador VESC soporta **menos de `60 V`** (una batería de `54,6 V` lo quema), el ESP32 es un chip suelto sin USB/pines, o el cable USB es solo de carga.

#### Français (Magasin d'Électronique, Robotique ou FabLab)
> **Bonjour, je cherche le contrôleur et les composants logiques pour un vélo électrique open-source 48 V :**
> 1. Un **contrôleur FOC compatible VESC prévu pour `≥ 60 V` (idéalement `75–84 V`, ex. Flipsky 75100/75200, MakerX) avec port UART**.
> 2. Une carte **ESP32-WROOM-32 DevKit (avec USB et broches soudées)** ou **Raspberry Pi Pico 2 (`RP2350`)** + **câble USB data**.
> 3. Un **écran OLED I2C `128×64` de `1,3"` (`SH1106`) ou `0,96"` (`SSD1306`)** + **3 boutons-poussoirs momentanés** étanches (`UP`, `DOWN`, `POWER`).
> 4. **Résistances couche métal 1/4 W 1 %** (`100 kΩ` + `4,7 kΩ`) pour pont diviseur `< 3,3 V`.
> 5. *(Tableau de bord optionnel uniquement) :* **Raspberry Pi Zero 2 W** + microSD `16 Go+` Classe 10 + petit écran mini-HDMI/SPI.
>
> **❌ NE PAS ACHETER SI :** Le contrôleur VESC est limité à **moins de `60 V`** (une batterie de `54,6 V` le grille !), l'ESP32 est un module nu sans USB/broches, ou le câble USB est uniquement de charge.

---

### Card 4 · 🏪 Local 3D Printing Shop or FabLab 🟢

#### English
> **Hello! I have `.stl` files exported from `cad/*.scad` (handlebar display mount, controller box base + lid, PAS sensor bracket, and optional Pi Zero case). Please print them in **PETG or ASA** outdoor plastic (`30–40%` infill, `≥ 3` perimeters).**
>
> **❌ DO NOT BUY IF:** They print bike mounts in **PLA plastic**—PLA softens in sunlight and near a warm motor controller! *(Never use 3D-printed parts for structural or brake loads.)*

#### Español (Servicio de Impresión 3D / FabLab)
> **Hola, traigo archivos `.stl` de `cad/*.scad` (soporte de pantalla para manillar, caja del controlador base + tapa y soporte del sensor PAS). Por favor imprímalos en **PETG o ASA** para exterior (relleno `30–40 %`, `≥ 3` perímetros).**
>
> **❌ NO COMPRAR SI:** Usan **plástico PLA**—se ablanda con el sol y el calor del controlador. *(Nunca use piezas impresas para cargas estructurales ni de frenado.)*

#### Français (Atelier d'Impression 3D / FabLab)
> **Bonjour, j'ai des fichiers `.stl` issus de `cad/*.scad` (support d'écran de cintre, boîtier contrôleur base + couvercle, support capteur PAS). Merci de les imprimer en **PETG ou ASA** résistant à l'extérieur (remplissage `30–40 %`, `≥ 3` parois).**
>
> **❌ NE PAS ACHETER SI :** L'atelier propose du **PLA**—il ramollit au soleil et près du contrôleur chaud. *(N'utilisez jamais de pièces imprimées pour des charges structurelles ou de freinage.)*

---

## Detailed BOM Item-by-Item Reference Cards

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
