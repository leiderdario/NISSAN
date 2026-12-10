# Plan v3: identidad de concesionario, garaje y recorrido en carretera (las 6 fases implementadas el 10 dic 2026)

Referencia: downeynissan.com (negro asfalto con leve gris, rojo Nissan, tipografía bold en mayúsculas, mucha información útil pero saturada).
Regla general: tomar su seriedad y su información, no su saturación. Todo el texto del sitio sigue en inglés.

---

## Fase 1 — Hero: vidrio realista, vista desde arriba, entorno
**Vidrio (rehecho desde cero, el actual se ve como telaraña):**
1. Impacto: destello, grietas radiales que nacen del punto donde pega el carro (0.15 s) y una ráfaga de partículas de vidrio que salen hacia el usuario, con brillo y desenfoque de movimiento.
2. Toda la pantalla se parte en fragmentos poligonales irregulares (Voronoi, como un vidrio templado real, no anillos).
3. Salida tipo "Shatter" de PowerPoint: los fragmentos caen con gravedad, giran en 3D y se desvanecen escalonados (≈1.2 s).
4. Pantalla limpia. No queda nada roto.
- Movimiento reducido: sin vidrio.

**Vista desde arriba:** al arrastrar en vertical, la cámara sube hasta casi cenital (vista del techo) y vuelve. Los lados se mantienen como hoy (sin giro completo).

**Entorno (el verde no convence):** la foto es la Sierra Este (Owens Valley), que en la realidad es **desierto alto**: tierra seca clara, salvia gris-verde, piedras y nada de césped ni abetos en el valle. Por eso hoy "no encaja". Propuesta:
- Suelo: textura fotoescaneada de tierra seca/arena compacta (Poly Haven, CC0), con variación de tono.
- Vegetación: solo salvia y matorral bajo + rocas, más dispersos; quitar los abetos del primer plano.
- Polvo/calima leve en el horizonte para fundir el 3D con la foto.
- Alternativa B si lo prefieres: cambiar el lugar completo (p. ej. carretera costera de California) con otra foto. Más trabajo y riesgo.

## Fase 2 — Garaje estilo carrusel ("a lo Need for Speed")
- Flechas ‹ › (y teclado/deslizar) cambian el carro: el actual sale por un lado y entra el siguiente girando sobre una plataforma; nombre, versión y precio "from" en una ficha.
- **Paso 1 (seguro):** el Rogue en 5 colores como el flyer: rojo, blanco perla, gris, azul y negro. Sin descargas extra: solo se repinta.
- **Paso 2 (depende de licencias):** otros modelos (Kicks, Pathfinder, Z, Frontier) solo si encuentro modelos 3D con licencia libre y buen peso. Si no hay, se queda en colores. Cada modelo extra suma ~2–3 MB y se descarga solo cuando se elige.

## Fase 3 — Identidad: color asfalto, navbar, scrollbar, transición
- Paleta: negro asfalto `#1d1e20` / gris `#2a2c2f` en secciones clave, rojo `#c3002f` de acento, blanco para texto. Títulos en mayúsculas bold condensada (fuente libre de Google, no la de Nissan).
- Navbar al bajar: barra negro asfalto con texto blanco, subrayado rojo en el enlace activo y una línea roja fina inferior (el transparente del cielo se queda igual).
- Scrollbar: carril negro, pulgar rojo con borde asfalto.
- Transición hero → siguiente sección (**recomiendo combinarla con la Fase 4**): la carretera del hero se funde en una franja de asfalto con las líneas amarillas, que continúa hacia abajo. Sin frontera blanca de golpe.

## Fase 4 — Recorrido en carretera + carrito guía
Opción B adaptada (ligera, sin el 3D):
- Una carretera 2D (asfalto + doble línea amarilla) acompaña todo el scroll como columna/fondo, desde el final del hero hasta el contacto.
- **Carrito guía:** Nissan pequeño 2D visto desde arriba (silueta reconocible de Rogue/Z, dibujo propio sin el logo oficial). Avanza según el scroll y deja estela por donde pasó (barra de progreso). Arranca al centro de la segunda sección y se va hacia la derecha sin tapar el botón lateral; si se eligen "Used Cars", su recorrido se va a la izquierda (lado de los nuevos); termina en el centro de "Contact me".
- **Botón lateral** (vuelve, como añadido): a la derecha "Used Cars →"; al pulsarlo aparece a la izquierda "← New Cars". Los botones actuales se mantienen.

## Fase 5 — Inventario: filtros y más información de usados
- Filtros completos como el concesionario pero plegados: botón "Filters" que abre un panel lateral (hamburguesa) con secciones desplegables: precio, año, millaje, marca, modelo, carrocería, tracción, combustible, transmisión. Chips de filtros activos + "Clear all". Orden por precio/millaje/año.
- Fichas de usados con más letra pequeña, **solo con datos reales**:
  - Del VIN, con el decodificador público y gratuito de NHTSA (vPIC): versión, motor, tracción, transmisión, combustible, carrocería, puertas, planta de fabricación.
  - Desglose de precio como el concesionario: precio, doc fee $85, registro electrónico $37, emisiones $50 → precio final (a verificar contigo).
  - Millaje, stock/VIN copiable, botón "Ask about this car" con el VIN ya escrito.
  - Lo que no tenemos (colores, CARFAX, equipamiento) **no se inventa**: se muestra "Ask me" en su lugar.

## Fase 6 — Secciones con seriedad de concesionario
- "From first message to your keys" y "What buyers say": fondo asfalto, numeración grande en rojo, tarjetas sobrias con borde fino, estrellas y etiqueta "Sample review" que se mantiene hasta tener reseñas reales.
- Contacto + mapa "americano": bloque de horario tipo letrero, botones grandes "Get directions / Call / WhatsApp", mapa con marco oscuro y pin propio, dirección bien visible.
- Footer: asfalto con textura y doble línea amarilla en un borde, sin pasar por debajo del texto; columnas, horario, créditos.

---

## Orden propuesto
1 → 3 → 4 → 2 → 5 → 6 (primero lo que más se ve; el garaje después de la identidad para que su ficha ya use el estilo nuevo).
