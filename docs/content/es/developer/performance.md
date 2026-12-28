---
title: "Rendimiento y trabajo acotado"
docId: "developer.performance"
translationKey: "developer.performance"
locale: "es"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "2c2feabbe633ae189c6cb37e11ec9958bec2e14dff82e6197dda28d5f43cbd52"
translationRevision: "8b9e17c4d657755518bf3a540ea41c8d6b527da9c7a1da4cb57066c4cde62a8d"
order: 110
---

# Rendimiento y trabajo acotado {#performance-and-bounded-work}

<span id="goal-and-prerequisites"></span>

Repite los mismos eventos con una sola compilación y un perfil limpio. Compara la latencia y los eventos perdidos.

[eventos](events.md)

## Medir el límite adecuado {#measure-the-right-boundary}

La bandeja del escritorio separa presentación descartable y respuestas fiables. Las instantáneas pueden combinarse; el desbordamiento fiable debe fallar visiblemente. Entrada LIVE, plugins, procesadores y automatizaciones tienen límites propios. Aumentar una cola puede trasladar presión de memoria o latencia a la siguiente etapa.

El runtime frontend expone diagnósticos agregados en desarrollo o al compilar con `VITE_TIKTOOLS_DIAGNOSTICS=1`. Incluyen filas renderizadas, percentiles de intervalos de cuadros, llamadas pendientes, imágenes y temporizadores propios. Una WebView puede no proporcionar memoria del montón JavaScript. La visibilidad de página y ventana determina el interés de presentación, sin detener la contabilidad de negocio.

## Ejecutar una comparación dirigida {#run-a-focused-comparison}

<DocSteps>

1. Registra revisión, plataforma, mezcla de eventos, imágenes activas, pestaña y duración.
2. Establece una referencia con la misma muestra y periodo de medición.
3. Cambia un límite y compara caudal, latencia p95/p99, descartes, huecos, memoria retenida y drenaje al cerrar.
4. Incluye un plugin o consumidor lento y una cola saturada; una medición en reposo no prueba contrapresión.

</DocSteps>

```sh
bun scripts/task.ts test web live-feed-state
bun scripts/task.ts rust test -p tiktools-core --features persistence,provider-runtime --test live_throughput --locked
```

Revisa las características requeridas antes de activar una prueba nativa de rendimiento; las unidades dirigidas no necesitan una conexión TikTok real. Consulta `crates/tiktools-core/tests/live_throughput.rs` y las pruebas de la bandeja del escritorio.

## Resultado esperado y estado {#expected-result-and-status}

Las rutas acotadas implementan contadores y avisos de huecos. El [escritor ordenado actual](https://github.com/RemakeLive/remakelive-studio/blob/remake/crates/tiktools-core/src/services/points/queue.rs) rechaza escrituras saturadas antes de modificar memoria y prohíbe escribir síncronamente como alternativa. Los informes antiguos describen defectos de orden ya superados. Evalúa caché y recuperación con código/pruebas actuales; memoria visual acotada no demuestra corrección completa.

## Recuperación {#recover}

Si mejoran los cuadros y empeora la salud contable, revierte el cambio del límite e inspecciona admisión y escritura. Si crecen los temporizadores en pestañas ocultas, revisa la [liberación](lifecycle.md). Conserva cantidades de entrada, aceptadas y pérdidas clasificadas. Un hueco puede recuperar la vista, pero no reparar efectos rechazados o inciertos.
