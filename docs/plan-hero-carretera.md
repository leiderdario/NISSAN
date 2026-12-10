# Plan: Hero con carretera de montaña en California

Estado: **aprobado el 9 de diciembre de 2026**. Se implementa por fases, con aprobación antes de cada una.

## Visión

El fondo blanco del hero se reemplaza por una escena de carretera. El auto 3D llega manejando en línea recta hacia la pantalla por una carretera de montaña y se detiene mirando al usuario. El titular, el botón de WhatsApp y la animación de entrada actual se mantienen.

## Decisiones

| Tema | Decisión |
|---|---|
| Hora del día | Día soleado, sol de mediodía alto, cielo azul |
| Tipo de vía | Carretera de montaña de dos sentidos |
| Líneas | Doble amarillo al centro de la vía (a la izquierda del auto), blanco continuo en el borde derecho |
| Posición del auto | Centrado en la pantalla, dentro de su carril: la cámara se alinea con el carril, nunca sobre el doble amarillo |
| Montañas | San Gabriel Mountains (las que se ven desde Downey), foto panorámica alineada con el horizonte |
| NISSAN cromado | Se queda, flotando en el cielo detrás del auto, por encima del horizonte, con su brillo |
| Peso | Se aceptan unos 2–4 MB más de assets |
| Ruedas | Sí giran |

## Capas (de atrás hacia adelante)

1. Cielo y montañas: imagen de fondo.
2. Palabra NISSAN cromada (HTML, con el efecto de brillo actual).
3. Bruma en el horizonte, que une la carretera 3D con la foto.
4. Carretera 3D: asfalto con texturas reales (relieve, zonas mate y brillantes), líneas pintadas con desgaste leve, bermas.
5. Auto 3D con sombra real del sol sobre el asfalto.

## Física del manejo

- La carretera está fija y el auto avanza sobre ella.
- Las ruedas se separan por código en 4 piezas con su propio centro de giro.
- El giro de las ruedas es igual a la distancia recorrida dividida por el radio de la rueda: no patinan, desaceleran al frenar y se detienen con el auto.
- El rebote de suspensión y el cabeceo al frenar se aplican solo a la carrocería; las llantas quedan siempre apoyadas en el asfalto.
- Se mantiene la entrada actual: línea recta, desenfoque por velocidad, luces diurnas que se encienden y lente que se cierra.

## Cambios en la página

| Elemento | Después |
|---|---|
| Fondo del hero | Cielo, montañas y carretera |
| "Your next Nissan" | Negro (sobre el cielo claro) |
| "without the runaround.", rating, crédito del modelo 3D | Blanco con sombra suave (sobre el asfalto) |
| Botón de WhatsApp | Verde, sin cambios |
| Header | Transparente arriba, texto oscuro sobre el cielo |
| Borde inferior | Corte limpio entre el asfalto y la sección siguiente |
| Móvil | Cámara reencuadrada para la pantalla vertical: el auto y el horizonte visibles, el cielo se recorta |

Todo el texto debe cumplir contraste WCAG AA. Todo el sitio sigue en inglés.

## Fases

Al terminar cada fase: build, typecheck, capturas en móvil y escritorio, y aprobación antes de seguir.

1. **Carretera 3D:** asfalto, doble amarillo, borde blanco, bermas, cámara en el carril, auto centrado, sombra del sol. Capturas con la escena quieta.
2. **Ruedas y suspensión:** separar las ruedas, giro según la distancia, rebote y cabeceo solo en la carrocería. Revisión cuadro por cuadro.
3. **Cielo, montañas y NISSAN:** foto alineada con el horizonte, bruma, luz de sol con reflejos, pintura reajustada a luz exterior, NISSAN flotando en el cielo.
4. **Integración en la página:** colores y contraste del texto, header, transición inferior, encuadre en móvil.
5. **Rendimiento y respaldo:** texturas más livianas y sombras más simples en móvil, carga diferida, imagen fija de la escena completa si el navegador no soporta 3D, prueba en un celular de gama media simulado.

## Assets

- Asfalto y entorno para reflejos: Poly Haven (CC0).
- Montañas: foto de las San Gabriel con licencia libre; si ninguna encaja con el horizonte, se propone generar una imagen.
- Registrar la fuente y la licencia de cada asset en un comentario junto a donde se usa.

## Riesgos

- La foto de montañas debe coincidir con la perspectiva de la carretera; si no encaja, ajustar la cámara o recortar la foto.
- Al separar las ruedas, piezas mal asignadas (disco de freno, tornillos) harían "temblar" la rueda; revisar de cerca en la Fase 2.
- En celulares de gama baja, el sol con sombras reales es lo más pesado; usar la versión simplificada de la Fase 5.
