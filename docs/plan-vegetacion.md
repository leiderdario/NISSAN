# Plan: vegetación y suelo realistas (pendiente de aprobación)

## Problema
- Escala: el carro mide 5 unidades (≈ 4.65 m reales). Los arbustos miden 0.25–0.8 (≈ 0.2–0.7 m) y los pinos 2–4.2 (≈ 2–4 m).
  En la Sierra real la salvia mide 0.6–2 m y los pinos Jeffrey 20–35 m. Todo está entre 3 y 10 veces más pequeño.
- Textura: plantas y pradera están dibujadas por código (manchas de color) y se nota que son 3D.

## Opciones
| | Qué es | Realismo | Peso | Riesgo |
|---|---|---|---|---|
| A | Recortes de fotos reales (PNG/WebP con transparencia) de salvia, pinos y rocas, a escala real, en planos dentro del 3D | Alto | +300–500 KB | Al arrastrar el carro ±35° se nota que son planos; luz fija de la foto |
| B | Suelo con textura escaneada real (pasto seco + grava de Poly Haven, CC0, como el asfalto) y sin plantas 3D: la vegetación lejana ya viene en la foto de las montañas | Alto y uniforme | +150 KB | Más vacío cerca de la carretera |
| C | Modelos 3D escaneados (fotogrametría) de arbustos y árboles | Máximo | +5–20 MB | Rompe la carga rápida que acabamos de lograr |
| D | Franja de vegetación generada con IA que empalme con la foto | Alto | +200 KB | Que no case en luz y color con la foto real |
| **E (recomendada)** | **B + A**: suelo escaneado real, unos pocos recortes de fotos reales cerca de la carretera a escala correcta con sombra suave, y lo lejano lo pone la foto | Alto | +450–650 KB | El de A, reducido porque solo hay pocos elementos cerca |

## Más realismo en la carretera (va con cualquier opción)
- Franjas más oscuras y pulidas donde pisan las llantas.
- Parches de sellado de grietas (tar snakes, típicos de California) y alguna reparación de asfalto.
- Borde irregular entre el asfalto y la grava, en vez de una línea recta.
- Reflectores amarillos entre la doble línea amarilla.
- Brillo leve del sol en el asfalto, a contraluz.

## Al terminar
Build, typecheck, capturas en escritorio y móvil, y medir el tiempo de carga.
