# TikTools Stage · módulo experimental

Extrae la carpeta y ejecuta `python3 prueba.py`. El servidor usa una dirección local y no instala paquetes. Abre la URL de la terminal en el navegador que quieras probar. El botón **Guardar JSON** conserva las muestras y los datos del adaptador localmente.

El archivo `stage.mjs` es un módulo ES independiente de Vue. Para reutilizarlo, copia ese archivo y los modelos que necesites en un sitio propio con HTTPS o en localhost. Los archivos `.raw` ya están descomprimidos. Conserva sus índices y atributos intactos.

## Dibujar un fotograma con WebGL 2

El siguiente ejemplo usa las luces, los materiales y las sombras del sitio. El lienzo debe tener dimensiones CSS. Mantén estos objetos entre fotogramas.

```js
import { Renderer, FaceFilter, projectedFragment, decodePack, grid, gridPack, gridShot } from './stage.mjs';

const canvas = document.querySelector('canvas');
const config = { width: 544, height: 306, count: 1000, packed: true };
canvas.width = config.width;
canvas.height = config.height;
const renderer = new Renderer({
  canvas, detailed: false, onLost: () => console.warn('Contexto perdido'),
  filter: gl => new FaceFilter(gl), fragment: projectedFragment,
});
await renderer.compile();
const pack = decodePack(await (await fetch('./machine.raw')).arrayBuffer());
const camera = gridShot(config.width / config.height);
const machine = gridPack(pack, camera, config, { shadowSize: renderer.lightweight ? 512 : 1024 });
const scene = grid({ machine }, config);
function draw(frame) {
  const { shot, draws } = scene.frame(frame);
  renderer.render(shot, draws, config.width, config.height);
}
draw(0);
// Al desmontar el lienzo, llama a renderer.dispose().
```

## Calcular la animación en WebGPU

Usa un lienzo nuevo. La aplicación debe comprobar la compatibilidad antes de asignarle un contexto. Si WebGPU no está disponible, usa WebGL 2. El módulo no cambia paquetes, permisos ni políticas de aislamiento.

```js
import { createStage, decodePack, gridPack, gridShot } from './stage.mjs';

const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' });
if (adapter) {
  const device = await adapter.requestDevice();
  const canvas = document.querySelector('canvas');
  const config = { width: 544, height: 306, count: 1000 };
  const pack = decodePack(await (await fetch('./machine.raw')).arrayBuffer());
  const stage = await createStage(device, { canvas, lightweight: !!adapter.info?.isFallbackAdapter });
  const shot = gridShot(config.width / config.height);
  const selected = gridPack(pack, shot, config, { shadowSize: stage.shadowSize });
  const layer = stage.grid(selected, config);
  function draw(frame) {
    stage.render(shot, [layer.at(frame)], config.width, config.height);
  }
  draw(0);
  // Al terminar, llama a stage.dispose() y luego a device.destroy().
}
```

La cuadrícula es una prueba determinista de piezas opacas. `gridPack` calcula una sola malla conservadora para ese recorrido y cámara. Vuelve a crearlo si cambian la cámara, las dimensiones, el número de piezas o las sombras. En WebGPU la posición y la rotación se actualizan en un pase de cómputo. La cámara y la luz usan listas independientes de instancias. Las lecturas de `layer.counts()` sirven para verificar recuentos fuera del bucle normal.

## Escenas propias

Ambos motores aceptan `render(shot, draws, width, height, resting)`. El argumento `shot` contiene `camera`, `focus` y `light`. El plano de suelo es opcional. Cada entrada de `draws` contiene `pack`, `mesh` y una lista de instancias con transformación `at`, color `tint` y emisión `glow`. Consulta los tipos de `landing/src/stage/engine/renderer.ts` en la rama experimental.

En lotes densos puedes reutilizar un `Float32Array` de 16 valores por instancia, con las tres filas afines y RGBA de tinte y emisión. Usa `instances: []` y `packed: {data, count}` en el lote. Mantén el orden del cristal y no mezcles instancias opacas y transparentes. La física de contactos y los sonidos siguen siendo responsabilidad de la aplicación.

La prueba de la página utiliza `requestAnimationFrame`, controles de sonido y movimiento independientes, y el modo de movimiento reducido del sistema. Los ejemplos anteriores dibujan un único fotograma para no iniciar una animación sin consentimiento.
