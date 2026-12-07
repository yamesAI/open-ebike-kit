# Guía de montaje (español)

> Traducción asistida por máquina, necesita revisión por un hablante nativo. Versión de referencia:
> BUILD-GUIDE.md (inglés). Solo la parte de seguridad está traducida; el resto es un borrador
> pendiente (STUB). Lea SAFETY.es.md primero. Este diseño necesita una revisión calificada antes de
> que alguien lo construya o lo use. No está certificado ni afirma cumplir ninguna norma.

## Pasos de seguridad
1. Lea SAFETY.es.md completo antes de empezar.
2. Cableado: instale primero el fusible y el interruptor principal; mantenga el interruptor APAGADO;
   verifique la polaridad con un multímetro antes de cada conexión; revise los niveles de señal de
   3,3 V y 5 V.
3. Fusible, cables y conectores (cifras de referencia, necesitan una revisión calificada): fusible de
   15 A clasificado para al menos 60 V CC (los fusibles de cuchilla de 32 V CC no sirven); cables de
   batería 14 AWG (unos 2,1 mm²) de menos de 1 m; conectores tipo XT60; señales 22-26 AWG. Nunca
   dimensione para los 100 A del controlador.
4. En VESC Tool: corriente máxima de batería 4,58 A (250 W a 54,6 V), sin regeneración (0 A), y
   cortes por temperatura del MOSFET (70-85 °C) y del motor (80-100 °C) configurados.
5. Primer encendido con la rueda en el aire:
   - La pantalla muestra OFF; el botón POWER pasa a IDLE (el VESC debe responder primero).
   - Al pedalear: RUN y el motor acelera suave. Al dejar de pedalear: se detiene en aprox. medio
     segundo.
   - Al apretar cada freno mientras pedalea: el motor se detiene al instante. Desconecte un
     conector de freno (línea abierta): el motor también debe parar (fallo seguro, normal-cerrado).
   - Ponga IGNORE_MOTOR_TEMP=0 si hay un sensor de temperatura del motor (config.h; el valor por
     defecto es 1 en esta lista de materiales).
   - Desconecte el ESP32 (o su UART) con el motor girando: el motor debe parar por el tiempo límite
     de la app del VESC.
   - Desconecte el UART del VESC: FAULT "NO VESC" y el motor se detiene. Apague y encienda para
     borrar.
   - Con el MPPT opcional: cargador presente -> CHARGE, sin motor mientras carga.
   - Gire la rueda y compare la velocidad con un velocímetro o GPS; si no coincide, corrija pares de
     polos, relación de engranes y circunferencia de la rueda.
6. Prueba de manejo solo después de una revisión calificada, en un lugar cerrado y seguro, con
   asistencia nivel 1.

## Resto de la guía
STUB: pendiente de traducción (impresión de soportes, instalación mecánica, configuración del VESC,
carga del firmware). Ver BUILD-GUIDE.md.
