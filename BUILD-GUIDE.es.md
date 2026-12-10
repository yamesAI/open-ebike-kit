# Guía de montaje (español) v1

> **Lea [SAFETY.es.md](SAFETY.es.md) primero.** Este diseño necesita una revisión calificada antes de que alguien lo construya o lo use. No está certificado ni afirma cumplir ninguna norma.
>
> Traducción asistida por máquina, bienvenida la revisión por hablantes nativos. Versión de referencia: [BUILD-GUIDE.md](BUILD-GUIDE.md) (inglés) · [Français](BUILD-GUIDE.fr.md).

## Resumen rápido

- **Objetivo:** Construir una bicicleta eléctrica con asistencia al pedaleo de 250 W, económica y confiable, usando piezas genéricas disponibles en la mayoría de los países.
- **Ruta más simple (montaje base):** Filtre [BOM.csv](BOM.csv) por `category=core` (ítems 1, 2, 4–11, 14–16; cambie el ítem 6 por el 17 si usa Pico 2). Deje la carga solar (ítems 12–13) y el panel Pi Zero (ítems 18–21) para después de verificar el montaje base.
- **Pasos:** (1) Imprimir soportes → (2) Instalación mecánica → (3) Cableado → (4) Configurar VESC → (5) Cargar firmware ESP32/Pico 2 → (6) Lista de verificación con la rueda en el aire → (7) Prueba de manejo.

## 0. Antes de empezar
- **Piezas:** Consulte [BOM.csv](BOM.csv). Use las columnas `spec`, `sourcing_tier` y `local_equivalent` para conseguir piezas en su país (tiendas de bicicletas, proveedores eléctricos solares/VE, electrónica local o servicios de impresión 3D). Los precios y enlaces son referencias del 2026-12-07, no cotizaciones.
- **Herramientas:** Llaves Allen, herramientas de rueda, pinzas ponchadoras, cautín, multímetro, termorretráctil, impresora 3D (o servicio de impresión local), una PC con VESC Tool y PlatformIO (VS Code o CLI).

## 1. Imprimir los soportes
Abra cada archivo en [cad/](cad/) con OpenSCAD, ajuste los parámetros al inicio (diámetro del manillar, diámetro del tubo, tamaño del controlador), renderice, exporte a STL e imprima en **PETG o ASA** (no use PLA: se ablanda con el sol y cerca de un controlador caliente).
- `display_mount.scad`: `bar_d` = diámetro del manillar.
- `controller_box.scad`: ajuste `ctrl_l/w/h` según su controlador; imprima `part="base"` y `part="lid"`.
- `pas_bracket.scad`: `tube_d` y `offset_z` para que el sensor quede a 1–3 mm de los imanes.

## 2. Instalación mecánica
1. Reemplace la rueda trasera por la rueda con motor de cubo. Instale brazos de torsión (*torque arms*). Pase el cable del motor por la vaina dejando holgura para desmontar la rueda.
2. Coloque el disco de imanes PAS en la biela (lado del eje de pedalier) y el soporte del sensor en el cuadro.
3. Instale interruptores de freno normalmente cerrados (NC) (o recablee las palancas del kit como NC): cerrados a GND al soltar; un cable abierto o conector desconectado debe leerse como freno activado.
4. Monte la batería y la caja del controlador en una posición baja y centrada; sujete la caja al cuadro con correas.
5. Fije el soporte de la pantalla en el manillar.

## 3. Cableado
Siga [docs/WIRING.md](docs/WIRING.md). Fusible, cables y conectores (cifras de referencia, ejemplo únicamente, **necesitan una revisión calificada**): la corriente de batería está limitada a **4,58 A** (250 W / 54,6 V). Ejemplo: fusible principal de **15 A** clasificado para al menos **60 V CC** (muchos fusibles de cuchilla automotrices solo soportan 32 V CC y no sirven); cables de batería de silicona **14 AWG** (~2,1 mm²) de menos de 1 m; conectores tipo **XT60** (verifique que su corriente continua supere ampliamente la del fusible); cables de señal **22–26 AWG**. Regla: `corriente de operación < fusible <= corriente continua del BMS` y `fusible < corriente admisible de cables y conectores`. Nunca dimensione para los 100 A del controlador.

Instale primero el fusible y el interruptor principal, mantenga el interruptor **APAGADO** y verifique la polaridad con un multímetro antes de cada conexión. Revise los niveles de señal de 3,3 V frente a 5 V.

## 4. Configuración del controlador (VESC)
Cargue el firmware oficial de VESC (sin modificar) y configúrelo con VESC Tool siguiendo [docs/VESC-CONFIG.md](docs/VESC-CONFIG.md), con la rueda en el aire. El modo FOC y la regeneración en el controlador listado no están verificados (el anuncio no los especifica): confírmelo en VESC Tool. En VESC Tool configure corriente máxima de batería en **4,58 A**, sin regeneración (`0 A`), y cortes por temperatura de MOSFET (70–85 °C) y motor (80–100 °C).

## 5. Cargar el firmware en el ESP32
```bash
cd firmware
pio test -e native      # pruebas de lógica en su PC
pio run -e esp32dev -t upload
```
Edite primero [firmware/src/config.h](firmware/src/config.h): pines, pares de polos, circunferencia de la rueda y relación de engranes.

## 5b. Variante Raspberry Pi (opcional)
- **Pico 2 en lugar de ESP32:** Cablee según [docs/WIRING.md](docs/WIRING.md) (variante Raspberry Pi) y ejecute `pio run -e pico2 -t upload` (mantenga pulsado BOOTSEL al conectarlo por primera vez). Misma lógica y pruebas.
- **Panel Pi Zero 2 W:** Imprima `cad/pi_zero_case.scad` (base y `part="lid"`). En Raspberry Pi OS active el puerto serie (`raspi-config`: login shell por serie NO, hardware serie SÍ), copie `dashboard/`, ejecute `pip install -r requirements.txt` y luego `python3 dash.py --port /dev/serial0`. Muestra velocidad, batería, nivel de asistencia, entrada solar y registro CSV de viajes con estimación de CO2 ahorrado (método y fuentes en [docs/TELEMETRY.md](docs/TELEMETRY.md); configure `--grid-share` y `--displaced-share`). Alimente la Pi con su propio regulador de 5 V (ítem 21 del BOM), nunca desde el buck del ESP32/Pico.
- **Seguridad en Raspberry Pi OS:** Cambie la contraseña predeterminada; deje SSH y Wi-Fi desactivados si no los usa (el panel no necesita red). Consulte https://www.raspberrypi.com/documentation/computers/configuration.html
- **Aislamiento de seguridad:** El panel es solo informativo. Todas las pruebas de la sección 6 deben pasar con el panel desconectado.

## 6. Lista de verificación del primer encendido (rueda en el aire)
- La pantalla muestra `OFF`; el botón `POWER` pasa a `IDLE` (el VESC debe responder primero).
- Al pedalear: `RUN` y el motor acelera suave. Al dejar de pedalear: se detiene en aprox. medio segundo.
- Al apretar cada freno mientras pedalea: el motor se detiene al instante. Desconecte un conector de freno (línea abierta): el motor también debe parar (fallo seguro, normal-cerrado).
- Los botones `UP`/`DOWN` cambian la asistencia; nivel `0` = sin asistencia.
- Desconecte el UART del VESC: `FAULT "NO VESC"` y el motor se detiene. Apague y encienda para borrar.
- Con el MPPT opcional: cargador presente → `CHARGE`, sin motor mientras carga (también permitido con batería descargada bajo 39 V).
- En VESC Tool confirme corriente máxima de batería en **4,58 A** y cortes por temperatura de MOSFET. Ponga `IGNORE_MOTOR_TEMP=0` si hay sensor de temperatura del motor (`config.h`; el valor por defecto es `1` para este BOM) y active el corte de temperatura de motor en VESC. Déjelo en `1` si no hay sensor.
- Desconecte el ESP32 (o su UART) con el motor girando: el motor debe parar por el tiempo límite de la app del VESC.
- Gire la rueda y compare la velocidad con un velocímetro o GPS; si no coincide, corrija pares de polos, relación de engranes y circunferencia de la rueda (de lo contrario la reducción a 25 km/h será incorrecta).

## 7. Prueba de manejo
Solo después de una revisión calificada. Empiece en un lugar cerrado y seguro, con asistencia nivel 1.
