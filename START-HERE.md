# Start Here: Complete Beginner's Guide (No Engineering Needed!)

**Never wired anything in your life? You are in the right place.**

This guide turns a regular pedal bicycle into an electric-assist bike using parts you can buy at local shops. We skip the scary jargon and tell you **when to do a step yourself** and **when to pay a local bike shop \$10 to help**.

> **Important Safety Rule:** Read [SAFETY.md](SAFETY.md) before riding. These open plans are not certified. Have a local bike mechanic or qualified technician double-check your brakes, battery, and wiring before your first road ride.

---

## Can I Build This With Zero Experience?

- **Time needed:** 1 relaxed weekend (about 5–7 hours total).
- **Tools you need at home:** Phillips (+) screwdriver, hex/Allen wrench set (for bike bolts), wire cutters or strong scissors, electrical tape, zip ties, and a basic \$10 voltage tester (multimeter).
- **Skill levels used in this guide:**
  - 🟢 **Anyone Can Do This:** Simple household tools.
  - 🟡 **Ask a Local Bike / Electronics Shop:** Worth 15 minutes of local shop help if you are unsure.
  - 🔴 **Qualified Battery / Electrical Check ONLY:** Never build a raw lithium battery pack from scratch at home—buy a sealed pack with a built-in safety board!

---

## What Are the 5 Main Pieces? (Plain-English Picture)

![48V Electric Bicycle Conversion Kit — Beginner Overview of the 5 Main Pieces](docs/images/ebike-5-pieces-overview.jpg)

Think of an electric bike like a simple team of 5 helpers:

1. **The Muscle (Motor Wheel):** A regular bike rear wheel with a quiet electric motor built inside the center hub.
2. **The Fuel Tank (48 V Battery Pack):** A sealed rechargeable battery with a built-in safety circuit inside.
3. **The Safety Weak-Link (Main Fuse + Switch):** A cheap safety fuse on the red power wire—if wires ever touch by mistake, it breaks instantly so nothing catches fire.
4. **The Gas Pedal Helper (Speed Controller):** Takes power from the battery and feeds smooth power to the motor wheel.
5. **The Tiny Brain + Screen (\$5 Computer Board):** Watches your pedals and brake levers. It only lets the motor help when you pedal, and cuts power the instant you squeeze a brake!

---

## Step-by-Step Visual Cheat Sheet (Print or Save to Phone)

![48V DIY E-Bike Conversion Kit — 4-Step Beginner Safety & Assembly Guide](docs/images/ebike-step-by-step-guide.jpg)

---

## Step 0: Where Do I Buy Parts?

Do **not** worry about the technical CSV spreadsheet yet.
Open **[SHOPPING-GUIDE.md](SHOPPING-GUIDE.md)** on your phone or print it out.

- It groups every part by **which real local store to visit** (bike shop, solar/electrical shop, hardware store, 3D print shop).
- Each part has an exact **"Show This to the Shopkeeper"** sentence and a **"DO NOT BUY IF..."** mistake warning.
- **Start with items marked `[CORE]` only.** Skip solar charging and the extra dashboard until your basic bike rides!

---

## Step 1: Your 10-Minute "First Win" (Before Buying Big Parts!) 🟢

Test the tiny \$5 brain board first so you feel comfortable—no coding required!

**Parts needed right now:** 1× ESP32 (or Raspberry Pi Pico 2) brain board, 1× USB phone cable
**Tools needed right now:** Any computer with Chrome/Edge browser (no tools needed)

1. Plug the small brain board into your computer with a USB data cable.
2. **No-code install option:**
   - **If using a Raspberry Pi Pico 2:** Hold the tiny white `BOOTSEL` button while plugging in USB. A drive pops up like a USB stick—drag and drop the `.uf2` software file onto it!
   - **If using an ESP32:** Use a 1-click browser installer (**ESP Web Tools** via Chrome Web Serial, or the free Android `ESPFlash` app over USB) once a release `.bin` is published—no coding software needed.
   - *(Developers who want to compile from source can use [BUILD-GUIDE.md](BUILD-GUIDE.md).)*
3. Connect the small 4-wire screen to the brain board (match `+` to `3.3V`, `-` to `GND`).

> **✋ Stop and Check Your Work (30 seconds):**
> - Does the small screen light up and show text?
> - If yes, celebrate—you just programmed the brain! Unplug USB before moving on.

---

## Step 2: Fit the Motor Wheel & Brake Levers 🟡

**Parts needed right now:** Motor rear wheel, safety brake levers, pedal magnet disc + sensor
**Tools needed right now:** Bike wrenches, hex/Allen keys (or visit your local bike shop for 20 minutes!)

1. **Check your bicycle first:** Make sure your bike has strong brakes and a solid metal frame (steel frames are toughest).
2. Swap your regular rear wheel for the motor rear wheel and tighten the axle nuts securely. *(Tip: A local bike shop can swap the wheel and adjust your brakes in 15 minutes!)*
3. Mount the safety brake levers on your handlebars and clip the pedal magnet ring onto your crank arm.

> **✋ Stop and Check Your Work (30 seconds):**
> - Spin the rear wheel by hand—does it spin freely without rubbing the brake pads?
> - Squeeze both brakes—do they stop the wheel firmly?

---

## Step 3: Connect the Brain, Screen & Safety Fuse (Power OFF!) 🟢

**STOP — Order Guard:** Keep the big battery **UNPLUGGED and across the room** during this entire step!

**Parts needed right now:** Brain board, speed controller, 5 V step-down power box, main 60 V+ DC safety fuse, ON/OFF switch, wires
**Tools needed right now:** Small screwdriver, wire cutters, electrical tape, zip ties

1. Put the main safety fuse and ON/OFF switch on the **RED (+)** wire right next to the battery plug.
2. Connect the small wires between the brain board, speed controller, brake switches, and pedal sensor following the color-coded map in [docs/WIRING.md](docs/WIRING.md).
3. Wrap every exposed metal splice tightly with electrical tape or heat-shrink tubing so no bare copper sticks out.

> **✋ Stop and Check Your Work (30 seconds):**
> - Gently tug every wire—nothing should pull loose.
> - Double-check every **RED (+)** wire goes only to `+` and every **BLACK (−)** wire goes only to `−`.

---

## Step 4: 📸 30-Second Phone Photo Safety Check (Before Plugging In Battery!)

Before you plug in the battery for the first time, take **one bright overhead photo** of your wired electronics and battery connector. Send it to a knowledgeable friend or paste it into Gemini / any vision AI with this exact message:

> "I am a beginner building an open-source 48 V e-bike conversion kit and have NOT plugged in the battery yet. Please inspect my photo for dangerous mistakes before I turn on power:
> 1. Are any bare copper wire strands sticking out where they could touch a neighboring terminal?
> 2. Is the main DC fuse placed on the RED (+) battery lead close to the battery?
> 3. Do the RED (+) and BLACK (−) wires match the `+` and `−` markings on the step-down converter and controller?
> 4. Do you see anything loose, pinched by moving bike parts, or wired backward?
> Give me a simple PASS or STOP checklist in plain everyday English."

---

## Step 5: Safe Wheel-Off-the-Ground First Test 🟡

**Never sit on the bike for the first test!** Lift the rear wheel completely off the ground (prop the bike on a stand or flip it safely upside down).

1. Turn the main switch **OFF**, plug in the battery, then turn the main switch **ON**.
2. Check that the screen turns on and the rear wheel stays **completely still** when you are not pedaling.
3. Spin the pedals gently by hand—the rear wheel should smoothly start helping.
4. **Critical Safety Test:** While the wheel is spinning, squeeze a brake lever—the motor **must cut out immediately**. Unplug one brake wire—the motor must also refuse to spin!

---

## Plain-English Troubleshooting ("If Something Goes Wrong")

| What You See | Likely Cause | Simple 1-Line Fix |
|---|---|---|
| **Screen stays completely black** | Fuse blown, switch off, or loose 5 V wire | Turn switch OFF, check the fuse, and test the 5 V output wire with your \$10 meter. |
| **Motor refuses to help when pedaling** | Brake lever stuck or brake wire unplugged | Check both brake plugs—safety mode blocks the motor if a brake wire is loose! |
| **Pedaling does nothing, no brake fault** | Pedal magnet disc too far from sensor | Slide the magnet disc closer so the gap is about the thickness of a coin (1–2 mm). |
| **Wheel spins backward** | Motor phase wires reversed | Swap any two of the 3 thick motor wires (or run the auto-detect wizard in VESC Tool). |
| **Anything smells hot or sparks** | Wiring short or wrong voltage rating | **Turn main switch OFF and unplug battery immediately.** Do not retry until inspected. |

*Ready for deeper technical settings or solar add-ons? See [BUILD-GUIDE.md](BUILD-GUIDE.md) and [docs/WIRING.md](docs/WIRING.md).*
