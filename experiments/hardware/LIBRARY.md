# TikTools Stage · módulo experimental

Extrae la carpeta y ejecuta `python3 prueba.py`. El servidor usa una dirección local y no instala paquetes. Abre la URL de la terminal en el navegador que quieras probar. El botón **Guardar JSON** conserva las muestras y los datos del adaptador localmente.

El archivo `stage.mjs` es un módulo ES independiente de Vue. Para reutilizarlo, copia ese archivo y los modelos que necesites en un sitio propio con HTTPS o en localhost. Los archivos `.raw` ya están descomprimidos. Conserva sus índices y atributos intactos.

## Repetir el recorrido

Pulsa **Detectar GPU**. Elige **Recorrido**, 112 muestras y **Evaluar 60 ms y 60 Hz en hardware**. Usa 1366 × 768 en escritorio o 780 × 844 para el encuadre móvil. La casilla configura una comparación WebGL 2 completa contra la versión publicada. Guarda cada JSON. Repite con las piezas en orden creciente, empezando por 1.000. Las gráficas integradas y los teléfonos pueden alcanzar límites distintos. Una ventana estrecha en un PC sigue midiendo ese PC.

El botón de evaluación exige un adaptador identificado y descarta SwiftShader, llvmpipe, adaptadores enmascarados y perfiles reducidos. También exige temporizadores de GPU válidos, MSAA, las sombras originales, muestras de imagen, cobertura opaca y una pasada continua de al menos diez segundos. El informe distingue entre una prueba superada, un incumplimiento y pruebas insuficientes. El navegador puede agrupar o descartar fotogramas antes de mostrarlos. Un resultado favorable solo describe el trabajo medido dentro del navegador.

Para repetir el control en software, desactiva las dos exigencias de hardware y usa 544 × 306 o 298 × 323. **Incluir variantes anteriores** añade `lean` y la comparación sin pase previo de profundidad `shaded`. En la cuadrícula también se puede comparar `packet`, que descarta triángulos sin cobertura en el perfil ligero. El resultado `stream` usa todas las caras originales y comprueba las instancias visibles en una pasada separada a un punto por píxel.

## Dibujar con WebGL 2

El ejemplo usa el modelo original de 120 triángulos por pieza. Mantén los objetos entre fotogramas. Sustituye el lienzo y vuelve a crear los recursos si se pierde el contexto.

```js
import { Renderer, decodePack, orbitGrid, grid, projectedFragment } from './stage.mjs';

const canvas = document.querySelector('canvas');
const config = { width: 1366, height: 768, count: 1000, packed: true };
canvas.width = config.width;
canvas.height = config.height;
const renderer = new Renderer({
  fragment: projectedFragment, canvas, detailed: true, onLost: () => console.warn('Contexto perdido'),
});
await renderer.compile();
const machine = decodePack(await (await fetch('./machine.raw')).arrayBuffer());
let scene = orbitGrid({ machine }, config);
try {
  scene.motion.compile(renderer.gl);
} catch {
  scene.motion.dispose();
  scene = grid({ machine }, config);
}
function draw(frame) {
  const { shot, draws } = scene.frame(frame);
  renderer.render(shot, draws, config.width, config.height);
}
draw(0);
function close() {
  scene.motion?.dispose();
  renderer.dispose();
}
```

`OrbitMotion` mantiene ocho números de 32 bits por pieza. WebGL 2 calcula las filas de transformación una vez por fase y las usa para sombras y color. El encuadre de `orbitGrid` es fijo. Crea otra cuadrícula si cambian las dimensiones o la cantidad. El descarte previo solo elimina trayectorias completamente externas tanto a la luz como a la cámara. El búfer pertenece a un único contexto y no cruza al hilo de trabajo. Para la escena de la página se pueden importar las opciones `swiftOptions`. El motor nunca inicia el sonido ni controla la simulación por su cuenta.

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

## Agrupar etiquetas

Para una superficie con etiquetas del mismo tamaño se puede inicializar `Renderer` con `layers: MAX_LABELS` y, después de `await renderer.compile()`, comprobar `renderer.supportsLayers` antes de crear `new LabelAtlas(renderer.gl)`. Pasa a `atlas.batch(draws, pictures, shot, width / height)` un mapa de identificadores numéricos a lienzos. El método devuelve el lote de etiquetas opacas contiguas cuando coinciden la malla y las coordenadas de textura. Si devuelve `undefined`, resuelve los identificadores con `renderer.picture` y dibuja como de costumbre. Envía cada lote antes de preparar el siguiente porque el mapa de capas se reutiliza. Con `atlas.changed(canvas)` se actualiza esa capa en la próxima entrega. Al desmontar, llama a `atlas.invalidate()` antes de liberar el motor. Cada capa conserva sus propios mapas de reducción y el orden de los materiales. La página activa este camino únicamente para el estante de la variante `swift`.

## Comparar el pase de profundidad

En el recorrido, activa **Incluir variantes anteriores**. La fila `shaded` conserva el material y las sombras de `lean`, pero evita el dibujo adicional de profundidad. La diferencia solo se aplica al perfil ligero durante el movimiento. Este perfil se usa en software y cuando el navegador rechaza el contexto preferido. El perfil completo omite este pase. La prueba no cambia la configuración del sitio.

En el módulo, usa `shadedOptions` en lugar de `leanOptions` para medir ese mismo perfil. En la página de prueba, compara `?engine=lean&prepass=off` con `?engine=lean`.
