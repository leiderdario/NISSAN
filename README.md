# Your Nissan Insider

Sitio de un consultor de ventas de Downey Nissan. La interfaz está en inglés.

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · three.js (React Three Fiber)

## Cómo correrlo

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de producción
npm run typecheck
for t in lib/*.test.ts; do node "$t"; done   # pruebas
```

## Antes de publicar

En `config/consultant.ts` hay datos de ejemplo: nombre, teléfono, WhatsApp, horario, calificación y
número de familias. Las reseñas también son de muestra. Los cargos del concesionario y las
especificaciones de los modelos están por verificar. El inventario se copió de downeynissan.com el
9 de diciembre de 2026.

La decoración navideña de la sección de contacto está en `components/christmas.tsx`, con las
instrucciones para quitarla.

## Dónde está cada cosa

- `app/page.tsx`: la página, sección por sección.
- `components/car-viewer.tsx` y `components/garage-*`: el carro 3D y el carrusel de modelos.
- `components/road-trip.tsx`: la carretera con semáforos que acompaña el scroll.
- `config/` y `data/`: textos, modelos e inventario.

## Modelos 3D

Para sumar uno: guarda el `.glb` original en `models-original/` (no se sube al repo), corre
`node scripts/compress-model.mjs <nombre>` y agrégalo en `data/garage.ts` con su crédito.

## Créditos

Modelos 3D adaptados, licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/):
[Rogue](https://sketchfab.com/3d-models/2022-nissan-rogue-48fa53c7743745949b9cb518b7b67579) por tonielpro520,
[Frontier](https://sketchfab.com/3d-models/2022-nissan-frontier-feb34e903db74fc684705ed6fefcd231) por David_Holiday,
[Sentra](https://sketchfab.com/3d-models/nissan-sentra-b17-4e261bd2d93a438ebdabf8cc6b41cf58) por Davidson.

[Foto de la Sierra Nevada](https://commons.wikimedia.org/wiki/File:Eastern_Sierra_Nevada.jpg) por Corey Leopold, CC BY 2.0.

Proyecto independiente: Nissan es marca de su propietario.
