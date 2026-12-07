# SEGURIDAD

> Traducción asistida por máquina, necesita revisión por un hablante nativo. La versión de
> referencia es SAFETY.md (inglés); si hay diferencias, vale la versión en inglés.

**Este diseño necesita una revisión calificada antes de que alguien lo construya o lo use.** No ha
sido revisado ni probado en hardware, no está certificado y no afirma cumplir ninguna ley ni norma.
Constrúyalo y úselo bajo su propio riesgo.

## Riesgos eléctricos
- Una batería de litio 13S se carga hasta **54,6 V CC** (4,2 V por celda). Trátela como un peligro:
  un cortocircuito puede soldar herramientas, provocar un incendio y quemar la piel. Use herramientas
  aisladas, instale primero el fusible principal, trabaje con el interruptor apagado y nunca trabaje
  en una batería que se está cargando.
- Todos los interruptores, fusibles, relés y convertidores del lado de la batería deben tener una
  clasificación de al menos 60 V CC.
- El controlador debe estar clasificado para 60 V o más (54,6 V a plena carga más un margen para
  la regeneración y los picos).
- Fusible, cables y conectores: cifras de referencia (solo ejemplo, **necesita una revisión
  calificada**): la corriente de batería está limitada a 4,58 A (250 W / 54,6 V). Ejemplo: fusible
  principal de 15 A con clasificación de al menos 60 V CC (muchos fusibles de cuchilla de automóvil
  solo soportan 32 V CC: no sirven); cables de batería de silicona 14 AWG (unos 2,1 mm²) para tramos
  de menos de 1 m; conectores tipo XT60 (verifique que la clasificación continua del fabricante esté
  muy por encima del fusible); cables de señal 22-26 AWG. Regla: corriente de trabajo < fusible <=
  corriente continua de descarga del BMS, y fusible < clasificación del cable y del conector. Nunca
  dimensione el fusible ni el cable para los 100 A del controlador.
- Límite de potencia: la corriente de batería está limitada a 4,58 A, así que la potencia de entrada
  queda en 250 W o menos a 54,6 V. Configúrelo en VESC Tool; el límite del ESP32 es solo una
  segunda capa.

## Batería de litio e incendio
- Use celdas y un BMS de origen comprobable. El BMS debe proteger contra sobrecarga, descarga
  excesiva, sobrecorriente y cortocircuito. Nunca lo puentee.
- Cargue solo con el cargador correspondiente o con un MPPT ajustado a 54,6 V (CV) y una corriente
  no mayor que el límite de carga del BMS, sobre una superficie no inflamable, bajo vigilancia, lejos
  de salidas y de lugares donde se duerme.
- Deje de usar una batería hinchada, caliente, con olor, con fugas, golpeada o mojada.
- Guárdela y cárguela a temperatura ambiente. Tenga un plan contra incendios: un fuego de litio puede
  reavivarse; llame a los servicios de emergencia.
- Envío de baterías: las baterías de litio necesitan pruebas UN 38.3 (por ejemplo, en EE. UU.
  49 CFR 173.185). Necesita una revisión calificada.

## Aspectos legales (no es asesoría; necesita una revisión calificada)
- **EN 15194** (EPAC de la UE) se usa solo como referencia: 250 W de potencia nominal continua,
  asistencia reducida y cortada a 25 km/h, o antes si el ciclista deja de pedalear. Su alcance dice
  "hasta 48 V CC inclusive"; una batería 13S es de 48 V nominales pero 54,6 V a plena carga, así que
  no está claro si entra.
- **México**: no se han revisado las reglas para bicicletas eléctricas ni para kits de conversión.
  Pendiente de revisar.
- EE. UU., Brasil y otras regiones: ver el informe de investigación; cada una necesita una revisión
  calificada.
- Sin acelerador y sin regeneración en v1.

## Mecánica
- Los motores de buje hacen fuerza sobre las punteras: use brazos de torque y verifique que el cuadro
  y las punteras aguantan un motor. Verifique que los frenos son suficientes para el peso y la
  velocidad extra.
- Los soportes impresos de cad/ no tienen pruebas de carga. No use piezas impresas para cargas
  estructurales. Imprima en PETG o ASA (no PLA: se ablanda al sol y cerca de un controlador
  caliente). La caja del controlador solo lleva el controlador; no es una pieza estructural.

## Firmware
- Los cortes de seguridad nunca dependen del panel opcional Raspberry Pi Zero 2 W (Linux). Solo lee
  una línea de telemetría de un solo sentido; todos los cortes ocurren en el ESP32 o el Pico 2 y en
  el VESC. La cifra de "CO2 ahorrado" es una estimación (docs/TELEMETRY.md).
- El firmware no se ha probado en hardware. Haga las primeras pruebas con la rueda en el aire.
- Los interruptores de freno son normal-cerrados y cortan el motor al instante: un cable suelto
  o una maneta desconectada se lee como frenado (0 A). Dejar de pedalear lo corta en
  aproximadamente medio segundo. Los cortes dependen del software, y el software puede fallar: los
  frenos mecánicos siempre deben poder detener la bicicleta con el motor a plena potencia. Un
  watchdog de hardware en el ESP32 o el Pico 2 reinicia la placa si el bucle principal se cuelga;
  el tiempo límite de la app del VESC es una segunda capa.
- Ponga IGNORE_MOTOR_TEMP=0 si hay un sensor de temperatura del motor (config.h; el valor por
  defecto es 1 en esta lista de materiales) y active el corte por temperatura del motor en el VESC.
