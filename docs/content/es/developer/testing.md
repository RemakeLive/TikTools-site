---
title: "Pruebas y límites de la evidencia"
docId: "developer.testing"
translationKey: "developer.testing"
locale: "es"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "fb5f56913a75b04a5be755e3f5d2cd5806b338e72de0a39af147870b31d68ced"
translationRevision: "acdf9a1a11d07174ae9208f7a48249c4dc56b5351f62bfba6a5b0ca75a6cad40"
order: 210
---

# Pruebas y límites de la evidencia {#tests-and-evidence-boundaries}

<span id="goal-and-prerequisites"></span>

Instala las dependencias con `bun ci` y Bun 1.5.0. Usa hosts y cuentas de prueba.

## Elegir una suite dirigida {#choose-a-focused-suite}

```sh
bun scripts/task.ts test
bun scripts/task.ts test web control-client
bun scripts/task.ts test bun automation
bun scripts/task.ts test rust tiktools-core batched_likes --features persistence,provider-runtime
bun scripts/task.ts rust test -p tiktools-client --test parity --locked
bun scripts/task.ts contracts --check
```

La suite rápida combina unidades Bun y Vitest de aplicación/widgets. El ejecutor dirigido valida argumentos y rechaza filtros Rust sin coincidencias en lugar de aceptar cero pruebas. Usa el acceso `rust` cuando necesites banderas Cargo fuera de la gramática dirigida.

## Verificar el límite real {#verify-the-actual-boundary}

Las pruebas Vue utilizan el cliente de control falso compartido. Playwright principal ejecuta la misma SPA contra un host `window.ipc` falso instalado antes de navegar. Las llamadas RPC desconocidas fallan y se comprueban errores de consola/página. Ejecuta Chromium, no Wry. Las suites de interfaz de plugins viven en su repositorio externo. Las pruebas de widgets comprueban la entrega del SDK y las plantillas compiladas.

Para trabajo de navegador autorizado, tras compilar recursos utiliza `bun scripts/task.ts test e2e`. Lanza un navegador y por eso se separa de la edición documental y revisión de código sin interfaz. Shell nativo, OBS Browser Source, teléfono, almacén seguro del sistema, sustitución del actualizador y dos equipos necesitan sus entornos reales y evidencia explícita.

## Tiempo de ejecución y coste CI {#execution-time-and-ci-cost}

Empieza localmente por un filtro de archivo/nombre o `bun scripts/task.ts test --changed`. La suite completa conserva el aislamiento de archivos; Vitest usa `vmThreads` para reutilizar el entorno DOM por worker sin compartir el estado de la aplicación entre archivos.

CI compara el rango completo del push o pull request. Las rutas documentales revisadas omiten jobs nativos; los cambios de Vue/demo ejecutan la puerta frontend. Código nativo, infraestructura de compilación, manifiestos de dependencias, rutas desconocidas o una comparación no disponible conservan todas las puertas existentes. `scripts/ci/ci-scope.mjs` contiene la política probada de selección. CI manual ofrece `frontend`, `native` o `full`; las llamadas reutilizables validan todo por defecto. El estado final CI rechaza jobs seleccionados fallidos o cancelados.

Las cachés Rust se separan por función, sistema operativo, toolchain, lockfile y revisión de fuentes. CI conserva tablas de líneas para depuración y desactiva sesiones incrementales para reducir el volumen de caché. Las pruebas seriales de SQLite/perfiles siguen siendo seriales hasta aislar sus recursos compartidos. No elimines esa protección para obtener un tiempo menor.

[Site](https://github.com/RemakeLive/remakelive-studio-site/blob/main/.github/workflows/site.yml) · CI revisa los cambios pertinentes en PR y en main, además de una ejecución semanal. Para publicar, activa `publish` en una ejecución manual o de repositorio. Deben pasar la compilación y las pruebas de navegador.

## Resultado esperado y estado {#expected-result-and-status}

**remakelive-studio** · `bun scripts/task.ts frontend-lint` · `bun scripts/task.ts frontend-build`

[remakelive-studio-site](https://github.com/RemakeLive/remakelive-studio-site) · `bun run docs:check` · `bun test docs/scripts`

## Recuperación {#recovery}

Si un filtro no encuentra nada, corrígelo sin declarar éxito. Si una muestra carece de un RPC nuevo, amplía su contrato explícito en lugar de aceptar cualquier llamada. Mantén visibles las verificaciones manuales inciertas u omitidas. El [ejecutor de pruebas](https://github.com/RemakeLive/remakelive-studio/blob/remake/scripts/lib/test-runner.ts) define la sintaxis vigente; [rendimiento](performance.md) explica evidencia reproducible bajo carga.

<span id="operational-details"></span>

<details>
<summary>Detalles de operación</summary>

**remakelive-studio**

```sh
bun x --no-install playwright install chromium
bun scripts/task.ts test e2e
```

[remakelive-studio-site](https://github.com/RemakeLive/remakelive-studio-site)

Compila ambos repositorios antes de probar el sitio. El flujo Site coloca la demo y la web de la revisión fijada junto al manual.

```sh
bun run site:build
git clone https://github.com/RemakeLive/remakelive-studio.git app-src
git -C app-src checkout --detach "$(jq -r .sourceCommit docs/contracts/api-provenance.json)"
(cd app-src && bun ci && bun scripts/task.ts demo build && bun scripts/task.ts web-app build)
cp -r app-src/dist/demo dist/site/demo
cp -r app-src/dist/web-app dist/site/app
bun x --no-install playwright install --only-shell chromium
bun run test:site
```

</details>
